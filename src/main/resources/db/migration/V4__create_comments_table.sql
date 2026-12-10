CREATE TABLE comments (
                          id         BIGSERIAL PRIMARY KEY,
                          body       VARCHAR(2000) NOT NULL,
                          issue_id   BIGINT        NOT NULL,
                          author_id  BIGINT        NOT NULL,
                          created_at TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

                          CONSTRAINT fk_comments_issue
                              FOREIGN KEY (issue_id) REFERENCES issues(id) ON DELETE CASCADE,
                          CONSTRAINT fk_comments_author
                              FOREIGN KEY (author_id) REFERENCES users(id)
);

CREATE INDEX idx_comments_issue_id ON comments(issue_id);