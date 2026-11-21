import { z } from "zod";
import publicProjects from "./public-projects.json";

export const categories = ["브랜딩", "디지털", "그래픽", "실험"] as const;

export const projectFormSchema = z.object({
  title: z.string().trim().min(1, "작업 제목을 입력해 주세요.").max(80),
  designer: z.string().trim().min(1, "디자이너 이름을 입력해 주세요.").max(80),
  category: z.enum(categories),
  year: z
    .string()
    .regex(/^(19|20)\d{2}$/, "1900~2099 사이의 연도를 입력해 주세요."),
  description: z.string().trim().min(1, "작업 소개를 입력해 주세요.").max(2000),
});

export const coverSchema = z
  .string()
  .max(900_000)
  .refine((value) => {
    if (
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)
    ) {
      return true;
    }
    if (value.startsWith("/projects/")) {
      return /^\/projects\/[\w.-]+$/.test(value);
    }
    return z.url({ protocol: /^https$/ }).safeParse(value).success;
  }, "지원하는 이미지 파일이나 HTTPS 이미지 주소를 사용해 주세요.");

export const projectSchema = projectFormSchema.extend({
  id: z.string().min(1),
  cover: coverSchema,
  sample: z.boolean().optional(),
});

export const projectListSchema = z
  .array(projectSchema)
  .refine(
    (projects) =>
      new Set(projects.map(({ id }) => id)).size === projects.length,
    "작업 ID가 중복되었습니다.",
  );

export type Category = (typeof categories)[number];
export type ProjectFormValues = z.infer<typeof projectFormSchema>;
export type Project = z.infer<typeof projectSchema>;

const samples: Project[] = [
  {
    id: "form",
    title: "Form & Field",
    designer: "PAPER",
    category: "브랜딩",
    year: "2026",
    cover: "/projects/form.webp",
    sample: true,
    description:
      "독립 디자인 스튜디오를 가정한 시각 아이덴티티. 접히는 면과 과감한 오렌지색을 중심으로 명함, 인쇄물, 패키지에 반복해서 쓸 수 있는 그래픽 시스템을 만들었습니다.",
  },
  {
    id: "common",
    title: "Common Ground",
    designer: "PAPER",
    category: "디지털",
    year: "2026",
    cover: "/projects/common.webp",
    sample: true,
    description:
      "여러 팀이 같은 데이터를 읽고 토론하는 상황을 위한 대시보드 콘셉트. 화면의 위계와 색을 조정해 모바일에서도 변화의 흐름을 쉽게 따라갈 수 있도록 구성했습니다.",
  },
  {
    id: "off-grid",
    title: "Off Grid",
    designer: "PAPER",
    category: "그래픽",
    year: "2025",
    cover: "/projects/off-grid.webp",
    sample: true,
    description:
      "가상의 타이포그래피 페스티벌을 위한 포스터와 소책자. 글자를 정렬 기준으로 쓰면서도 일부를 격자 밖으로 밀어내 행사 이름을 시각적으로 표현했습니다.",
  },
  {
    id: "soft-matter",
    title: "Soft Matter",
    designer: "PAPER",
    category: "실험",
    year: "2025",
    cover: "/projects/soft-matter.webp",
    sample: true,
    description:
      "투명한 재료의 굴절과 겹침을 살핀 3D 이미지 실험. 짙은 푸른 배경에서 유리와 아크릴의 경계가 어떻게 달라지는지 탐색했습니다.",
  },
];

export const publishedProjects = projectListSchema.parse(publicProjects);
export const exampleProjects = publishedProjects.length ? [] : samples;

export function mergeProjects(local: Project[], published: Project[]) {
  const publishedIds = new Set(published.map(({ id }) => id));
  return [...local.filter(({ id }) => !publishedIds.has(id)), ...published];
}
