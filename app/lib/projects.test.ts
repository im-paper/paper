import { describe, expect, it } from "vitest";
import {
  coverSchema,
  mergeProjects,
  projectListSchema,
  type Project,
} from "./projects";

const project: Project = {
  id: "first",
  title: "Portfolio",
  designer: "Designer",
  category: "브랜딩",
  year: "2026",
  description: "Description",
  cover: "https://example.com/cover.webp",
};

describe("portfolio publishing", () => {
  it("keeps the public copy after a local project appears in a deployment", () => {
    const published = { ...project, title: "Edited for publication" };
    const draft = { ...project, id: "second" };
    expect(mergeProjects([project, draft], [published])).toEqual([
      draft,
      published,
    ]);
  });

  it("rejects duplicate IDs in an archive", () => {
    expect(projectListSchema.safeParse([project, project]).success).toBe(false);
  });

  it("accepts bundled, uploaded and HTTPS covers", () => {
    expect(coverSchema.safeParse("/projects/cover.webp").success).toBe(true);
    expect(coverSchema.safeParse("data:image/webp;base64,AAAA").success).toBe(
      true,
    );
    expect(coverSchema.safeParse(project.cover).success).toBe(true);
  });

  it("rejects unsupported cover sources", () => {
    expect(
      coverSchema.safeParse("data:image/svg+xml;base64,AAAA").success,
    ).toBe(false);
    expect(coverSchema.safeParse("http://example.com/image.png").success).toBe(
      false,
    );
    expect(coverSchema.safeParse("/projects/../image.png").success).toBe(false);
  });
});
