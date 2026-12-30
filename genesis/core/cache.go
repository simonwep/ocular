package core

import (
	"sync"
	"time"
)

func CreateCache[T any](expiration time.Duration, fetch func() (T, error)) func() (T, error) {
	var (
		mutex   sync.Mutex
		value   T
		expires time.Time
		cached  bool
	)

	return func() (T, error) {
		mutex.Lock()
		defer mutex.Unlock()

		if cached && time.Now().Before(expires) {
			return value, nil
		}

		next, err := fetch()
		if err != nil {
			var zero T
			return zero, err
		}

		value = next
		expires = time.Now().Add(expiration)
		cached = true
		return value, nil
	}
}
