package middleware

import (
	"bytes"
	"errors"
	"io"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/tdewolff/minify/v2"
	"github.com/tdewolff/minify/v2/json"
	"github.com/tdewolff/parse/v2"
)

func MinifyJson() gin.HandlerFunc {
	return func(c *gin.Context) {
		if (c.Request.Method == "POST" || c.Request.Method == "PUT" || c.Request.Method == "PATCH") && c.ContentType() == "application/json" {

			m := minify.New()
			m.AddFunc("application/json", json.Minify)

			bodyReader := c.Request.Body
			defer bodyReader.Close()

			var minifiedBody bytes.Buffer
			if err := m.Minify("application/json", &minifiedBody, bodyReader); err != nil {
				var parseErr *parse.Error
				var maxBytesErr *http.MaxBytesError

				switch {
				case errors.As(err, &parseErr):
					c.AbortWithStatus(http.StatusBadRequest)
				case errors.As(err, &maxBytesErr):
					c.AbortWithStatus(http.StatusRequestEntityTooLarge)
				default:
					c.AbortWithStatus(http.StatusInternalServerError)
				}

				return
			}

			c.Request.Body = io.NopCloser(bytes.NewReader(minifiedBody.Bytes()))
			c.Request.ContentLength = -1
			c.Request.Header.Set("Content-Length", "-1")
		}

		c.Next()
	}
}
