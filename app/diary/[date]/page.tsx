import DiaryEditor from '@/app/components/DiaryEditor';

export default async function DiaryPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  return <DiaryEditor date={date} />;
}
