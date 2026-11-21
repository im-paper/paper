"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocalProjects } from "../lib/archive";
import {
  categories,
  exampleProjects,
  mergeProjects,
  publishedProjects,
  type Category,
  type Project,
} from "../lib/projects";
import { Modal, ProjectDetails, ProjectEditor } from "./ProjectDialog";

type Dialog =
  { kind: "detail"; project: Project } | { kind: "editor"; project?: Project };

const labels: Record<Category, string> = {
  브랜딩: "Brand identity",
  디지털: "Digital design",
  그래픽: "Graphic design",
  실험: "Experiments",
};

function downloadArchive(projects: Project[]) {
  const blob = new Blob([JSON.stringify(projects, null, 2) + "\n"], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "public-projects.json";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ProjectCard({
  project,
  local,
  onOpen,
}: {
  project: Project;
  local: boolean;
  onOpen: () => void;
}) {
  return (
    <article className="card">
      <button className="card-button" onClick={onOpen} aria-haspopup="dialog">
        <div className="card-image" data-category={project.category}>
          <Image
            src={project.cover}
            alt=""
            fill
            sizes="(max-width: 700px) 92vw, (max-width: 1400px) 46vw, 630px"
          />
        </div>
        <div className="card-details">
          <div className="min-w-0">
            <p className="card-category">
              {labels[project.category]}
              {local && " · 브라우저 저장"}
            </p>
            <h3>{project.title}</h3>
            <p className="card-author">
              {project.designer} · {project.year}
            </p>
          </div>
          <span className="card-action" aria-hidden="true">
            +
          </span>
        </div>
      </button>
    </article>
  );
}

export function Portfolio() {
  const [filter, setFilter] = useState<Category | "전체">("전체");
  const [activeDialog, setActiveDialog] = useState<Dialog>();
  const [notice, setNotice] = useState("");
  const local = useLocalProjects();
  const publicIds = new Set(publishedProjects.map(({ id }) => id));
  const drafts = local.filter(({ id }) => !publicIds.has(id));
  const allProjects = mergeProjects(drafts, [
    ...publishedProjects,
    ...exampleProjects,
  ]);
  const visible =
    filter === "전체"
      ? allProjects
      : allProjects.filter(({ category }) => category === filter);

  function saved(project: Project) {
    setFilter("전체");
    setActiveDialog({ kind: "detail", project });
    setNotice("이 브라우저에 작업을 저장했습니다.");
  }

  return (
    <>
      <header className="topbar" id="top">
        <div className="frame flex items-center justify-between">
          <a className="wordmark" href="#top" aria-label="PAPER 홈">
            PAPER<span>.</span>
          </a>
          <nav aria-label="주 메뉴" className="top-nav">
            <a href="#work">작업 둘러보기</a>
            <button
              className="primary"
              aria-haspopup="dialog"
              onClick={() => setActiveDialog({ kind: "editor" })}
            >
              <span aria-hidden="true">+</span> 작업 추가
            </button>
          </nav>
        </div>
      </header>

      <main className="frame">
        <section className="intro" aria-labelledby="intro-title">
          <p className="kicker">
            <span aria-hidden="true" /> PAPER / 디자인 아카이브
          </p>
          <h1 id="intro-title">
            Design<span> archive.</span>
          </h1>
          <div className="intro-bottom">
            <p>
              브랜딩부터 디지털, 그래픽과 실험까지.
              <br />
              서로 다른 디자이너의 작업을 한곳에서 만납니다.
            </p>
            <div className="asterisk" aria-hidden="true">
              ✳
            </div>
          </div>
        </section>

        <section id="work" className="work" aria-labelledby="work-title">
          <div className="work-heading">
            <h2 id="work-title">
              Selected work<span>.</span>
            </h2>
            <p aria-live="polite">{visible.length}개 작업</p>
          </div>
          <div className="filters" role="group" aria-label="작업 분야">
            {(["전체", ...categories] as const).map((category) => (
              <button
                key={category}
                aria-pressed={filter === category}
                onClick={() => setFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>
          {visible.length ? (
            <div className="project-grid">
              {visible.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  local={drafts.some(({ id }) => id === project.id)}
                  onOpen={() => setActiveDialog({ kind: "detail", project })}
                />
              ))}
            </div>
          ) : (
            <p className="empty">이 분야에 등록된 작업이 없습니다.</p>
          )}
          {drafts.length > 0 && (
            <div className="export-bar">
              <p>
                작업을 공개하려면 JSON을 내보낸 뒤 GitHub 저장소의 공개 목록에
                반영하세요.
              </p>
              <button
                className="subtle"
                onClick={() =>
                  downloadArchive(mergeProjects(drafts, publishedProjects))
                }
              >
                공개 목록 JSON 받기
              </button>
            </div>
          )}
        </section>
        <p className="sr-only" role="status">
          {notice}
        </p>
      </main>

      <footer className="footer">
        <div className="frame flex items-center justify-between">
          <a className="wordmark" href="#top" aria-label="PAPER 홈">
            PAPER<span>.</span>
          </a>
          <a href="#top">맨 위로</a>
        </div>
      </footer>

      {activeDialog && (
        <Modal onClose={() => setActiveDialog(undefined)}>
          {activeDialog.kind === "editor" ? (
            <ProjectEditor
              key={activeDialog.project?.id ?? "new"}
              project={activeDialog.project}
              onSaved={saved}
            />
          ) : (
            <ProjectDetails
              project={activeDialog.project}
              onEdit={
                drafts.some(({ id }) => id === activeDialog.project.id)
                  ? () =>
                      setActiveDialog({
                        kind: "editor",
                        project: activeDialog.project,
                      })
                  : undefined
              }
              onRemoved={() => {
                setActiveDialog(undefined);
                setNotice("작업을 삭제했습니다.");
              }}
            />
          )}
        </Modal>
      )}
    </>
  );
}
