package diagrams

import (
	"bufio"
	"cmp"
	"context"
	"errors"
	"fmt"
	"math"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"sync"
	"time"
)

// Recorder keeps the values of the wanted series: per minute for
// MinuteRetention (dir/minute, left out of CCU backups by .nobackup, see
// the WebUI's backup.tcl --exclude-tag) and per hour for good (dir/hour).
// Values are collected in memory and appended to the files every few
// minutes, so the flash memory is not written on every event.
type Recorder struct {
	dir string
	now func() time.Time

	mu      sync.Mutex
	wanted  map[string]bool
	current [2]map[string]*openPoint
	pending [2]map[string][]Point
	// The latest value of each series, for the current value shown: the
	// points only hold averages per interval
	last map[string]Sample
}

const (
	minuteRes = iota
	hourRes
)

var resolutions = [2]struct {
	name   string
	period int64
}{{"minute", 60}, {"hour", 3600}}

// MinuteRetention is how long the per-minute values are kept
const MinuteRetention = 60 * 24 * time.Hour

// Ranges up to this long are shown from the per-minute values
const minuteRange = 8 * 24 * time.Hour

// NewRecorder records into dir
func NewRecorder(dir string) *Recorder {
	r := &Recorder{dir: dir, now: time.Now, wanted: map[string]bool{}, last: map[string]Sample{}}
	for i := range r.current {
		r.current[i] = map[string]*openPoint{}
		r.pending[i] = map[string][]Point{}
	}
	return r
}

// SetWanted sets the keys of the series to record
func (r *Recorder) SetWanted(keys map[string]bool) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.wanted = keys
}

// Record adds a value of a series; values that are no number or boolean
// are ignored
func (r *Recorder) Record(key string, value any, at time.Time) {
	v, ok := ToFloat(value)
	if !ok {
		return
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	if !r.wanted[key] {
		return
	}
	if l, ok := r.last[key]; !ok || at.Unix() >= l.T {
		r.last[key] = Sample{T: at.Unix(), V: v}
	}
	for res := range resolutions {
		period := resolutions[res].period
		start := at.Unix() - mod(at.Unix(), period)
		p := r.current[res][key]
		if p != nil && p.T == start {
			p.add(v, unixSeconds(at))
			continue
		}
		if p != nil {
			r.pending[res][key] = append(r.pending[res][key], p.until(unixSeconds(at), period))
		}
		r.current[res][key] = newOpenPoint(start, v, unixSeconds(at))
	}
}

func mod(a, b int64) int64 {
	return ((a % b) + b) % b
}

// ToFloat converts a datapoint value; booleans are 0 and 1
func ToFloat(value any) (float64, bool) {
	switch v := value.(type) {
	case float64:
		return v, !math.IsNaN(v) && !math.IsInf(v, 0)
	case float32:
		return float64(v), true
	case int:
		return float64(v), true
	case int32:
		return float64(v), true
	case int64:
		return float64(v), true
	case bool:
		if v {
			return 1, true
		}
		return 0, true
	case string:
		switch strings.TrimSpace(v) {
		case "true":
			return 1, true
		case "false":
			return 0, true
		}
		f, err := strconv.ParseFloat(strings.TrimSpace(v), 64)
		return f, err == nil && !math.IsNaN(f) && !math.IsInf(f, 0)
	}
	return 0, false
}

func safeKey(key string) string {
	return strings.NewReplacer(":", "_", "/", "_").Replace(key)
}

// file is where a point of a resolution is kept: a file per day for
// minutes, per year for hours (UTC)
func (r *Recorder) file(res int, key string, t int64) string {
	ts := time.Unix(t, 0).UTC()
	name := ts.Format("2006-01-02")
	if res == hourRes {
		name = ts.Format("2006")
	}
	return filepath.Join(r.dir, resolutions[res].name, safeKey(key), name+".csv")
}

// Flush writes the finished intervals; with all also the current ones
// (on shutdown: a later value in the same interval is merged when read)
func (r *Recorder) Flush(all bool) error {
	r.mu.Lock()
	now := r.now()
	writes := map[string][]Point{}
	for res := range resolutions {
		for key, p := range r.current[res] {
			if period := resolutions[res].period; all || now.Unix() >= p.T+period {
				r.pending[res][key] = append(r.pending[res][key], p.until(unixSeconds(now), period))
				delete(r.current[res], key)
			}
		}
		for key, points := range r.pending[res] {
			for _, p := range points {
				f := r.file(res, key, p.T)
				writes[f] = append(writes[f], p)
			}
		}
		r.pending[res] = map[string][]Point{}
	}
	r.mu.Unlock()
	return r.write(writes)
}

func (r *Recorder) write(writes map[string][]Point) error {
	var errs []error
	if len(writes) > 0 {
		// Keeps the per-minute values out of the CCU backup
		minuteDir := filepath.Join(r.dir, resolutions[minuteRes].name)
		if err := os.MkdirAll(minuteDir, 0o755); err == nil {
			tag := filepath.Join(minuteDir, ".nobackup")
			if _, err := os.Stat(tag); errors.Is(err, os.ErrNotExist) {
				_ = os.WriteFile(tag, nil, 0o644)
			}
		}
	}
	for file, points := range writes {
		if err := appendPoints(file, points); err != nil {
			errs = append(errs, err)
		}
	}
	return errors.Join(errs...)
}

func appendPoints(file string, points []Point) error {
	if err := os.MkdirAll(filepath.Dir(file), 0o755); err != nil {
		return err
	}
	f, err := os.OpenFile(file, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0o644)
	if err != nil {
		return err
	}
	w := bufio.NewWriter(f)
	for _, p := range points {
		fmt.Fprintf(w, "%d,%s,%s,%s,%d\n", p.T, formatFloat(p.Avg), formatFloat(p.Min), formatFloat(p.Max), p.N)
	}
	if err := w.Flush(); err != nil {
		f.Close()
		return err
	}
	return f.Close()
}

func formatFloat(v float64) string {
	// Exact: counters reach hundreds of millions of Wh
	return strconv.FormatFloat(v, 'g', -1, 64)
}

func readPoints(file string, from, to int64, into []Point) []Point {
	f, err := os.Open(file)
	if err != nil {
		return into
	}
	defer f.Close()
	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		fields := strings.Split(scanner.Text(), ",")
		if len(fields) != 5 {
			continue
		}
		t, err1 := strconv.ParseInt(fields[0], 10, 64)
		avg, err2 := strconv.ParseFloat(fields[1], 64)
		lo, err3 := strconv.ParseFloat(fields[2], 64)
		hi, err4 := strconv.ParseFloat(fields[3], 64)
		n, err5 := strconv.Atoi(fields[4])
		if err1 != nil || err2 != nil || err3 != nil || err4 != nil || err5 != nil || n < 1 || t < from || t >= to {
			continue
		}
		into = append(into, Point{T: t, Avg: avg, Min: lo, Max: hi, N: n})
	}
	return into
}

// Query returns the values of a series from from to to (Unix seconds),
// combined into at most buckets points
func (r *Recorder) Query(key string, from, to int64, buckets int) []Point {
	res := hourRes
	if time.Duration(to-from)*time.Second <= minuteRange && r.now().Add(-MinuteRetention).Unix() <= from {
		res = minuteRes
	}
	var points []Point
	// The files of the days (minutes) or years (hours) in the range
	first := time.Unix(from, 0).UTC()
	if res == minuteRes {
		first = time.Date(first.Year(), first.Month(), first.Day(), 0, 0, 0, 0, time.UTC)
	} else {
		first = time.Date(first.Year(), 1, 1, 0, 0, 0, 0, time.UTC)
	}
	for t := first; t.Unix() < to; {
		points = readPoints(r.file(res, key, t.Unix()), from, to, points)
		if res == minuteRes {
			t = t.AddDate(0, 0, 1)
		} else {
			t = t.AddDate(1, 0, 0)
		}
	}
	// What is not written yet
	r.mu.Lock()
	for _, p := range r.pending[res][key] {
		if p.T >= from && p.T < to {
			points = append(points, p)
		}
	}
	if p := r.current[res][key]; p != nil && p.T >= from && p.T < to {
		points = append(points, p.until(unixSeconds(r.now()), resolutions[res].period))
	}
	r.mu.Unlock()
	return combine(points, from, to, buckets)
}

// Last returns the latest value recorded of a series since the start
func (r *Recorder) Last(key string) (Sample, bool) {
	r.mu.Lock()
	defer r.mu.Unlock()
	l, ok := r.last[key]
	return l, ok
}

// HasData reports whether anything was recorded for a series
func (r *Recorder) HasData(key string) bool {
	for res := range resolutions {
		if entries, err := os.ReadDir(filepath.Join(r.dir, resolutions[res].name, safeKey(key))); err == nil && len(entries) > 0 {
			return true
		}
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	for res := range resolutions {
		if r.current[res][key] != nil || len(r.pending[res][key]) > 0 {
			return true
		}
	}
	return false
}

// Sample is a single value of a series at a time (Unix seconds)
type Sample struct {
	T int64
	V float64
}

// Import writes older values of a series, as from the system protocol,
// before its first recorded one
func (r *Recorder) Import(key string, samples []Sample) error {
	writes := map[string][]Point{}
	cutoff := r.now().Add(-MinuteRetention).Unix()
	// Oldest first: how long a value lasted shows the next one
	samples = slices.SortedStableFunc(slices.Values(samples), func(a, b Sample) int { return cmp.Compare(a.T, b.T) })
	for res := range resolutions {
		period := resolutions[res].period
		byStart := map[int64]*openPoint{}
		var starts []int64
		for _, s := range samples {
			if res == minuteRes && s.T < cutoff {
				continue
			}
			start := s.T - mod(s.T, period)
			if p := byStart[start]; p != nil {
				p.add(s.V, float64(s.T))
				continue
			}
			byStart[start] = newOpenPoint(start, s.V, float64(s.T))
			starts = append(starts, start)
		}
		for _, start := range starts {
			f := r.file(res, key, start)
			writes[f] = append(writes[f], byStart[start].until(unixSeconds(r.now()), period))
		}
	}
	return r.write(writes)
}

// Prune deletes the per-minute values older than MinuteRetention. The
// hourly values stay, also of series no longer wanted: a diagram made
// again shows their history.
func (r *Recorder) Prune() {
	cutoff := r.now().Add(-MinuteRetention).UTC().Format("2006-01-02")
	base := filepath.Join(r.dir, resolutions[minuteRes].name)
	dirs, err := os.ReadDir(base)
	if err != nil {
		return
	}
	for _, dir := range dirs {
		if !dir.IsDir() {
			continue
		}
		files, _ := os.ReadDir(filepath.Join(base, dir.Name()))
		for _, f := range files {
			if day := strings.TrimSuffix(f.Name(), ".csv"); day < cutoff {
				_ = os.Remove(filepath.Join(base, dir.Name(), f.Name()))
			}
		}
	}
}

// Run writes the values every interval and prunes once a day until ctx is
// done, then writes what is left
func (r *Recorder) Run(ctx context.Context, interval time.Duration, onError func(error)) {
	ticker := time.NewTicker(interval)
	defer ticker.Stop()
	r.Prune()
	lastPrune := r.now()
	for {
		select {
		case <-ctx.Done():
			if err := r.Flush(true); err != nil {
				onError(err)
			}
			return
		case <-ticker.C:
			if err := r.Flush(false); err != nil {
				onError(err)
			}
			if r.now().Sub(lastPrune) > 24*time.Hour {
				r.Prune()
				lastPrune = r.now()
			}
		}
	}
}
