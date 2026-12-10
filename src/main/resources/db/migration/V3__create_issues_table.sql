CREATE TABLE issues (
                        id          BIGSERIAL PRIMARY KEY,
                        title       VARCHAR(200) NOT NULL,
                        description VARCHAR(4000),
                        status      VARCHAR(20)  NOT NULL DEFAULT 'OPEN',
                        priority    VARCHAR(20)  NOT NULL DEFAULT 'MEDIUM',
                        project_id  BIGINT       NOT NULL,
                        reporter_id BIGINT       NOT NULL,
                        assignee_id BIGINT,
                        created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
                        updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

                        CONSTRAINT chk_issues_status   CHECK (status IN ('OPEN', 'IN_PROGRESS', 'DONE')),
                        CONSTRAINT chk_issues_priority CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')),

                        CONSTRAINT fk_issues_project
                            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
                        CONSTRAINT fk_issues_reporter
                            FOREIGN KEY (reporter_id) REFERENCES users(id),
                        CONSTRAINT fk_issues_assignee
                            FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_issues_project_id  ON issues(project_id);
CREATE INDEX idx_issues_assignee_id ON issues(assignee_id);
CREATE INDEX idx_issues_status      ON issues(status);