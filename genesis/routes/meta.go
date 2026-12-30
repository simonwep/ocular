package routes

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/simonwep/genesis/core"
	"go.uber.org/zap"
)

const githubReleasesURL = "https://api.github.com/repos/simonwep/ocular/releases"

type releaseVersion struct {
	Version     string `json:"version"`
	ReleaseDate string `json:"release_date"`
}

type metaVersions struct {
	Current releaseVersion `json:"current"`
	Latest  releaseVersion `json:"latest"`
}

type githubRelease struct {
	TagName     string `json:"tag_name"`
	PublishedAt string `json:"published_at"`
}

var (
	githubHTTPClient = &http.Client{Timeout: 10 * time.Second}
	latestVersion    = core.CreateCache(24*time.Hour, func() (releaseVersion, error) {
		return fetchLatestVersion(githubHTTPClient, githubReleasesURL+"/latest")
	})
)

func Version(c *gin.Context) {
	latest, err := latestVersion()
	if err != nil {
		core.Logger.Error("failed to retrieve latest release metadata", zap.Error(err))
		c.JSON(http.StatusBadGateway, gin.H{"error": "failed to retrieve release metadata"})
		return
	}

	c.JSON(http.StatusOK, metaVersions{
		Current: releaseVersion{
			Version:     core.Config.AppBuildVersion,
			ReleaseDate: core.Config.AppBuildDate,
		},
		Latest: latest,
	})
}

func fetchLatestVersion(client *http.Client, endpoint string) (releaseVersion, error) {
	request, err := http.NewRequest(http.MethodGet, endpoint, nil)
	if err != nil {
		return releaseVersion{}, err
	}

	request.Header.Set("Accept", "application/vnd.github+json")
	request.Header.Set("User-Agent", "ocular")

	response, err := client.Do(request)
	if err != nil {
		return releaseVersion{}, err
	}

	defer response.Body.Close()
	if response.StatusCode != http.StatusOK {
		return releaseVersion{}, fmt.Errorf("GitHub returned status %d", response.StatusCode)
	}

	var release githubRelease
	if err := json.NewDecoder(response.Body).Decode(&release); err != nil {
		return releaseVersion{}, err
	}

	if release.TagName == "" || release.PublishedAt == "" {
		return releaseVersion{}, errors.New("GitHub latest release is missing version or release date")
	}

	return releaseVersion{
		Version:     release.TagName,
		ReleaseDate: release.PublishedAt,
	}, nil
}
