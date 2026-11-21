"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { removeLocalProject, saveLocalProject } from "../lib/archive";
import { prepareCover } from "../lib/cover";
import {
  categories,
  coverSchema,
  projectFormSchema,
  type Project,
  type ProjectFormValues,
} from "../lib/projects";

export function Modal({
  children,
  onClose,
}: {
  children: ReactNode;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="dialog"
      aria-labelledby="dialog-title"
      onClose={onClose}
    >
      <div className="dialog-inner">
        <form method="dialog" className="dialog-dismiss">
          <button className="icon-button" aria-label="닫기">
            ×
          </button>
        </form>
        {children}
      </div>
    </dialog>
  );
}

export function ProjectDetails({
  project,
  onEdit,
  onRemoved,
}: {
  project: Project;
  onEdit?: () => void;
  onRemoved: () => void;
}) {
  const [confirmRemoval, setConfirmRemoval] = useState(false);
  const [error, setError] = useState("");

  function remove() {
    try {
      removeLocalProject(project.id);
      onRemoved();
    } catch {
      setError("브라우저에서 작업을 삭제하지 못했어요.");
    }
  }

  return (
    <>
      <p className="dialog-meta">
        {project.category} / {project.year}
        {project.sample && " / 샘플 작업"}
      </p>
      <h2 id="dialog-title">{project.title}</h2>
      <p className="dialog-author">{project.designer}</p>
      <div className="dialog-image">
        <Image
          src={project.cover}
          alt={project.title + " 대표 이미지"}
          fill
          sizes="(max-width: 720px) 88vw, 630px"
        />
      </div>
      <p className="description">{project.description}</p>
      {onEdit && (
        <div className="dialog-actions">
          <button className="primary" onClick={onEdit}>
            수정
          </button>
          <button className="subtle" onClick={() => setConfirmRemoval(true)}>
            삭제
          </button>
        </div>
      )}
      {confirmRemoval && (
        <div className="delete-confirm">
          <p>이 브라우저에서 작업을 삭제할까요?</p>
          <button className="subtle" onClick={remove}>
            삭제 확인
          </button>
          <button className="subtle" onClick={() => setConfirmRemoval(false)}>
            취소
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </>
  );
}

export function ProjectEditor({
  project,
  onSaved,
}: {
  project?: Project;
  onSaved: (project: Project) => void;
}) {
  const [coverFile, setCoverFile] = useState<File>();
  const [imageUrl, setImageUrl] = useState(
    project?.cover.startsWith("https://") ? project.cover : "",
  );
  const [coverError, setCoverError] = useState("");
  const [saveError, setSaveError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: project ?? {
      category: categories[0],
      year: String(new Date().getFullYear()),
    },
  });

  async function submit(values: ProjectFormValues) {
    setCoverError("");
    setSaveError("");

    let cover = imageUrl.trim();
    try {
      if (coverFile) cover = await prepareCover(coverFile);
      if (!cover && !project?.cover.startsWith("https://"))
        cover = project?.cover ?? "";
    } catch (error) {
      setCoverError(
        error instanceof Error ? error.message : "이미지를 처리하지 못했어요.",
      );
      return;
    }

    const result = coverSchema.safeParse(cover);
    if (!result.success) {
      setCoverError(result.error.issues[0].message);
      return;
    }

    const next = {
      ...values,
      id: project?.id ?? crypto.randomUUID(),
      cover: result.data,
    };
    try {
      saveLocalProject(next);
    } catch {
      setSaveError(
        "브라우저 저장 공간이 부족하거나 저장이 차단되었어요. 더 작은 이미지를 사용하거나 이미지 주소를 입력해 주세요.",
      );
      return;
    }
    onSaved(next);
  }

  return (
    <>
      <h2 id="dialog-title">{project ? "작업 수정" : "작업 추가"}</h2>
      <p className="dialog-author">추가한 작업은 이 브라우저에 저장됩니다.</p>
      <form className="project-form" onSubmit={handleSubmit(submit)} noValidate>
        <fieldset disabled={isSubmitting}>
          <label>
            작업 제목
            <input
              {...register("title")}
              maxLength={80}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? "title-error" : undefined}
            />
            {errors.title && (
              <span id="title-error" className="error">
                {errors.title.message}
              </span>
            )}
          </label>
          <label>
            디자이너
            <input
              {...register("designer")}
              maxLength={80}
              aria-invalid={!!errors.designer}
              aria-describedby={errors.designer ? "designer-error" : undefined}
            />
            {errors.designer && (
              <span id="designer-error" className="error">
                {errors.designer.message}
              </span>
            )}
          </label>
          <div className="form-row">
            <label>
              분야
              <select {...register("category")}>
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label>
              연도
              <input
                {...register("year")}
                inputMode="numeric"
                maxLength={4}
                aria-invalid={!!errors.year}
                aria-describedby={errors.year ? "year-error" : undefined}
              />
              {errors.year && (
                <span id="year-error" className="error">
                  {errors.year.message}
                </span>
              )}
            </label>
          </div>
          <label>
            작업 소개
            <textarea
              {...register("description")}
              rows={4}
              maxLength={2000}
              aria-invalid={!!errors.description}
              aria-describedby={
                errors.description ? "description-error" : undefined
              }
            />
            {errors.description && (
              <span id="description-error" className="error">
                {errors.description.message}
              </span>
            )}
          </label>
          <label>
            대표 이미지 파일
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => setCoverFile(event.target.files?.[0])}
              aria-describedby="cover-help"
            />
            <span id="cover-help" className="hint">
              JPG, PNG, WebP · 최대 12MB
            </span>
          </label>
          <label>
            또는 이미지 주소
            <input
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              placeholder="https://"
              disabled={!!coverFile}
            />
          </label>
          {coverError && (
            <p role="alert" className="error">
              {coverError}
            </p>
          )}
          {saveError && (
            <p role="alert" className="error">
              {saveError}
            </p>
          )}
          <button className="primary" type="submit">
            {isSubmitting ? "저장 중…" : "작업 저장"}
          </button>
        </fieldset>
      </form>
    </>
  );
}
