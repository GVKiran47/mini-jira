CREATE TABLE projects (
                          id          BIGSERIAL PRIMARY KEY,
                          project_key VARCHAR(10)  NOT NULL UNIQUE,
                          name        VARCHAR(120) NOT NULL,
                          description VARCHAR(1000),
                          created_by  BIGINT       NOT NULL,
                          created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

                          CONSTRAINT fk_projects_created_by
                              FOREIGN KEY (created_by) REFERENCES users(id)
);