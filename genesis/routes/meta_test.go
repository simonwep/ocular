package routes

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/simonwep/genesis/core"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestVersion(t *testing.T) {
	oldLatestVersion := latestVersion
	latest := releaseVersion{Version: "v2.0.0", ReleaseDate: "2025-01-01T00:00:00Z"}
	latestVersion = func() (releaseVersion, error) { return latest, nil }
	t.Cleanup(func() { latestVersion = oldLatestVersion })

	response := httptest.NewRecorder()
	request := httptest.NewRequest(http.MethodGet, "/meta/version", nil)

	SetupRoutes().ServeHTTP(response, request)
	assert.Equal(t, http.StatusOK, response.Code)

	var body metaVersions
	require.NoError(t, json.NewDecoder(response.Body).Decode(&body))
	assert.Equal(t, metaVersions{
		Current: releaseVersion{Version: core.Config.AppBuildVersion, ReleaseDate: core.Config.AppBuildDate},
		Latest:  latest,
	}, body)
}

func TestFetchLatestVersion(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/repos/simonwep/ocular/releases/latest" {
			_, _ = w.Write([]byte(`{"tag_name":"v2.0.0","published_at":"2025-01-01T00:00:00Z"}`))
		} else {
			http.NotFound(w, r)
		}
	}))
	defer server.Close()

	latest, err := fetchLatestVersion(
		server.Client(),
		server.URL+"/repos/simonwep/ocular/releases/latest",
	)

	require.NoError(t, err)
	assert.Equal(t, releaseVersion{Version: "v2.0.0", ReleaseDate: "2025-01-01T00:00:00Z"}, latest)
}
