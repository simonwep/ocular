package core

import (
	"errors"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestCreateCache(t *testing.T) {
	fetchCount := 0
	cache := CreateCache(time.Hour, func() (string, error) {
		fetchCount++
		return "value", nil
	})

	first, err := cache()
	require.NoError(t, err)

	second, err := cache()
	require.NoError(t, err)

	assert.Equal(t, "value", first)
	assert.Equal(t, first, second)
	assert.Equal(t, 1, fetchCount)
}

func TestCreateCacheRetriesAfterFetchError(t *testing.T) {
	fetchCount := 0
	cache := CreateCache(time.Hour, func() (string, error) {
		fetchCount++
		if fetchCount == 1 {
			return "", errors.New("fetch failed")
		}
		return "value", nil
	})

	_, err := cache()
	require.Error(t, err)

	value, err := cache()
	require.NoError(t, err)
	assert.Equal(t, "value", value)
	assert.Equal(t, 2, fetchCount)
}

func TestCreateCacheExpires(t *testing.T) {
	fetchCount := 0
	cache := CreateCache(0, func() (int, error) {
		fetchCount++
		return fetchCount, nil
	})

	first, err := cache()
	require.NoError(t, err)

	second, err := cache()
	require.NoError(t, err)

	assert.Equal(t, 1, first)
	assert.Equal(t, 2, second)
}
