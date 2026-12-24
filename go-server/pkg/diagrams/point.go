package diagrams

import (
	"cmp"
	"math"
	"slices"
	"time"
)

// Point is the values of a series in one interval: their average, minimum
// and maximum and how many there were. T is the interval's start (Unix
// seconds).
type Point struct {
	T   int64
	Avg float64
	Min float64
	Max float64
	N   int
}

// openPoint is a Point values still come in for. A value counts for as long
// as it lasted, not once per event: a device reports often while its value
// changes and seldom while it stays. What a series had before its first
// value in the interval is left out, so the average stays between the
// minimum and the maximum.
type openPoint struct {
	Point
	// The average up to since, over seconds
	mean    float64
	seconds float64
	// The latest value, holding since then
	value float64
	since float64
}

func unixSeconds(t time.Time) float64 {
	return float64(t.Unix()) + float64(t.Nanosecond())/1e9
}

func newOpenPoint(start int64, v, at float64) *openPoint {
	return &openPoint{Point: Point{T: start, Avg: v, Min: v, Max: v, N: 1}, mean: v, value: v, since: at}
}

// weigh is the mean of mean over seconds and v over more seconds
func weigh(mean, seconds, v, more float64) float64 {
	if more <= 0 {
		return mean
	}
	// This way a value that never changes stays exactly itself
	return mean + (v-mean)*(more/(seconds+more))
}

func (p *openPoint) add(v, at float64) {
	if at > p.since {
		p.mean = weigh(p.mean, p.seconds, p.value, at-p.since)
		p.seconds += at - p.since
		p.since = at
	}
	p.value = v
	p.N++
	p.Min = math.Min(p.Min, v)
	p.Max = math.Max(p.Max, v)
}

// until is the point with its latest value holding until then, at most until
// the end of the interval
func (p *openPoint) until(at float64, period int64) Point {
	out := p.Point
	more := math.Min(at, float64(p.T+period)) - p.since
	switch {
	case more > 0:
		out.Avg = weigh(p.mean, p.seconds, p.value, more)
	case p.seconds > 0:
		out.Avg = p.mean
	default:
		// All in the same moment
		out.Avg = p.value
	}
	return out
}

// merge combines two points of the same interval, written in parts by a
// restart
func (p *Point) merge(o Point) {
	p.Avg = weigh(p.Avg, float64(p.N), o.Avg, float64(o.N))
	p.N += o.N
	p.Min = math.Min(p.Min, o.Min)
	p.Max = math.Max(p.Max, o.Max)
}

// combine sorts points, merges those of the same interval and, if there are
// more than buckets, those of the same bucket
func combine(points []Point, from, to int64, buckets int) []Point {
	slices.SortStableFunc(points, func(a, b Point) int { return cmp.Compare(a.T, b.T) })
	merged := []Point{}
	for _, p := range points {
		if n := len(merged); n > 0 && merged[n-1].T == p.T {
			merged[n-1].merge(p)
			continue
		}
		merged = append(merged, p)
	}
	if buckets < 1 || len(merged) <= buckets {
		return merged
	}
	return intoBuckets(merged, from, max((to-from+int64(buckets)-1)/int64(buckets), 1))
}

// intoBuckets combines the points of each width seconds. Each counts until
// the next one, as an interval without a value has no point.
func intoBuckets(points []Point, from, width int64) []Point {
	out := []Point{}
	var seconds float64
	for i, p := range points {
		start := from + (p.T-from)/width*width
		end := start + width
		if i+1 < len(points) {
			end = min(end, points[i+1].T)
		}
		lasted := float64(end - p.T)
		if n := len(out); n > 0 && out[n-1].T == start {
			b := &out[n-1]
			b.Avg = weigh(b.Avg, seconds, p.Avg, lasted)
			b.N += p.N
			b.Min = math.Min(b.Min, p.Min)
			b.Max = math.Max(b.Max, p.Max)
			seconds += lasted
			continue
		}
		p.T = start
		out = append(out, p)
		seconds = lasted
	}
	return out
}
