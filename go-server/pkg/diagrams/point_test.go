package diagrams

import (
	"slices"
	"testing"
	"time"
)

func recorderAt(t *testing.T, key string, now *time.Time) *Recorder {
	t.Helper()
	r := NewRecorder(t.TempDir())
	r.now = func() time.Time { return *now }
	r.SetWanted(map[string]bool{key: true})
	return r
}

// A plug reports ten times while the washing machine starts, then once when
// it draws 100 W for the rest of the hour
func TestAverageByTime(t *testing.T) {
	key := "A:1.POWER"
	start := time.Date(2026, 10, 4, 12, 0, 0, 0, time.UTC)
	now := start
	r := recorderAt(t, key, &now)
	for i := range 10 {
		r.Record(key, 2000.0, start.Add(time.Duration(i)*time.Second))
	}
	r.Record(key, 100.0, start.Add(10*time.Second))
	now = start.Add(time.Hour)
	if err := r.Flush(false); err != nil {
		t.Fatal(err)
	}
	p := r.Query(key, now.AddDate(-1, 0, 0).Unix(), now.Unix(), 0)
	if len(p) != 1 || !near(p[0].Avg, (2000.0*10+100*3590)/3600) || p[0].Min != 100 || p[0].Max != 2000 || p[0].N != 11 {
		t.Errorf("hour: %+v", p)
	}
}

func TestOpenPoint(t *testing.T) {
	// Never changing: exactly itself, however long
	p := newOpenPoint(0, 21.7, 3)
	for at := 4.0; at < 50; at += 0.7 {
		p.add(21.7, at)
	}
	if got := p.until(60, 60); got.Avg != 21.7 {
		t.Errorf("constant: %v", got.Avg)
	}
	// In the same moment the later one counts; an earlier time changes no weight
	p = newOpenPoint(0, 1, 10)
	p.add(5, 10)
	if got := p.until(10, 60); got.Avg != 5 || got.N != 2 || got.Min != 1 {
		t.Errorf("same moment: %+v", got)
	}
	p.add(7, 9)
	if got := p.until(9, 60); got.Avg != 7 {
		t.Errorf("clock set back: %+v", got)
	}
	// Not beyond the end of the interval
	p = newOpenPoint(0, 0, 0)
	p.add(1, 45)
	if got := p.until(6000, 60); !near(got.Avg, 0.25) {
		t.Errorf("end: %+v", got)
	}
}

func TestBucketsByTime(t *testing.T) {
	// 0 from the start, 60 for the last minute of ten
	points := []Point{{T: 0, N: 1}, {T: 540, Avg: 60, Max: 60, N: 30}, {T: 600, Avg: 6, Min: 6, Max: 6, N: 1}}
	got := intoBuckets(slices.Clone(points), 0, 600)
	if len(got) != 2 || !near(got[0].Avg, 6) || got[0].N != 31 || got[0].Max != 60 || got[1].Avg != 6 {
		t.Errorf("buckets: %+v", got)
	}
}
