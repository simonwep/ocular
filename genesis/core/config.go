package core

import (
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"time"

	"go.uber.org/zap"
)

var (
	Version   = "v0.0.0"
	Commit    = "unknown"
	BuildDate = "2022-03-24T17:38:03.000Z"
)

type AppConfig struct {
	DbPath             string
	BaseUrl            string
	JWTSecret          []byte
	JWTExpiration      time.Duration
	JWTCookieAllowHTTP bool
	AppBuildVersion    string
	AppBuildDate       string
	AppBuildCommit     string
	AppGinMode         string
	AppPort            string
	AppUsersToCreate   []User
	AppUserPattern     *regexp.Regexp
	AppKeyPattern      *regexp.Regexp
	AppDataMaxSize     int64
	AppKeysPerUser     int64
	LoginMaxAttempts   int64
	LoginLockDurations []time.Duration
}

var Config = func() AppConfig {
	config := AppConfig{
		DbPath:             resolvePath(env("GENESIS_DB_PATH")),
		BaseUrl:            env("GENESIS_BASE_URL"),
		JWTSecret:          parseJwtSecret(env("GENESIS_JWT_SECRET")),
		JWTExpiration:      time.Duration(parseInt(env("GENESIS_JWT_TOKEN_EXPIRATION"))) * time.Minute,
		JWTCookieAllowHTTP: env("GENESIS_JWT_COOKIE_ALLOW_HTTP") == "true",
		AppBuildVersion:    Version,
		AppBuildDate:       BuildDate,
		AppBuildCommit:     Commit,
		AppGinMode:         env("GENESIS_GIN_MODE"),
		AppPort:            env("GENESIS_PORT"),
		AppUsersToCreate:   parseInitialUserList(env("GENESIS_CREATE_USERS")),
		AppUserPattern:     regexp.MustCompile(env("GENESIS_USERNAME_PATTERN")),
		AppKeyPattern:      regexp.MustCompile(env("GENESIS_KEY_PATTERN")),
		AppDataMaxSize:     parseInt(env("GENESIS_DATA_MAX_SIZE")) * 1000,
		AppKeysPerUser:     parseInt(env("GENESIS_KEYS_PER_USER")),
		LoginMaxAttempts:   parseInt(env("GENESIS_LOGIN_MAX_ATTEMPTS")),
		LoginLockDurations: parseDurations(env("GENESIS_LOGIN_LOCKOUT_DURATIONS")),
	}

	return config
}()

func parseJwtSecret(raw string) []byte {
	if len(raw) == 0 || len(raw) < 32 {
		Logger.Fatal("GENESIS_JWT_SECRET must be set to a random string of at least 32 characters")
	}

	if raw == "insert-a-very-long-random-string-here" {
		Logger.Fatal("GENESIS_JWT_SECRET is still the documentation placeholder; set a random secret")
	}

	return []byte(raw)
}

func parseInitialUserList(raw string) []User {
	list := make([]User, 0)

	if len(raw) == 0 {
		return list
	}

	for item := range strings.SplitSeq(raw, ",") {
		user := strings.Split(item, ":")

		if len(user) != 2 {
			Logger.Warn("invalid pattern for allowed users", zap.String("user", item))
		} else {
			list = append(list, User{
				Name:     strings.TrimSuffix(user[0], "!"),
				Admin:    strings.HasSuffix(user[0], "!"),
				Password: user[1],
			})
		}
	}

	return list
}

func parseInt(str string) int64 {
	raw := strings.ReplaceAll(str, "_", "")
	if value, err := strconv.ParseInt(raw, 10, 64); err != nil {
		panic(err)
	} else {
		return value
	}
}

func parseDurations(raw string) []time.Duration {
	list := make([]time.Duration, 0)

	if len(strings.TrimSpace(raw)) == 0 {
		return list
	}

	for item := range strings.SplitSeq(raw, ",") {
		trimmed := strings.TrimSpace(item)

		if len(trimmed) == 0 {
			continue
		}

		d, err := time.ParseDuration(trimmed)
		if err != nil {
			Logger.Warn("invalid duration entry in GENESIS_LOGIN_LOCKOUT_DURATIONS", zap.String("value", trimmed), zap.Error(err))
			continue
		}

		list = append(list, d)
	}

	return list
}

func env(key string) string {
	if v := os.Getenv(key + "_FILE"); v != "" {
		data, err := os.ReadFile(v)

		if err != nil {
			Logger.Warn("failed to read env file", zap.String("key", key), zap.String("path", v), zap.Error(err))
			return ""
		}

		return strings.TrimSpace(string(data))
	}

	return os.Getenv(key)
}

func resolvePath(path string) string {
	return filepath.Join(currentDir(), path)
}

func currentDir() string {
	workdir, _ := os.Getwd()
	return workdir
}
