import { CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/features/clients/components/section";
import { formatFromContent } from "@/domain/posts";
import { getPublishTargets, getTaskPosts } from "@/features/posts/queries";
import { PostList } from "./post-list";
import { ScheduleDialog } from "./schedule-dialog";

/**
 * Publicação no card do conteúdo (como no HubSystem): as programações desta demanda (perfil, data, publicado ou erro)
 * e "Programar publicação" já com a legenda, o formato e a data do conteúdo.
 */
export async function TaskPublishing({ task, content, canPublish }: {
  task: { id: string; title: string; clientId: string };
  content: { format: string | null; caption: string | null; postOn: string | null };
  canPublish: boolean;
}) {
  const [posts, targets] = await Promise.all([getTaskPosts(task.id), canPublish ? getPublishTargets(task.clientId) : Promise.resolve([])]);
  const prefill = { taskId: task.id, title: task.title, format: formatFromContent(content.format), caption: content.caption ?? "", date: content.postOn };
  return (
    <Section
      title="Publicação"
      action={canPublish && targets.length > 0 ? (
        <ScheduleDialog clientId={task.clientId} targets={targets} prefill={prefill}
          trigger={<Button size="sm" variant="outline"><CalendarPlus aria-hidden="true" /> Programar publicação</Button>} />
      ) : undefined}
    >
      {posts.length ? (
        <PostList rows={posts} canManage={canPublish} />
      ) : (
        <p className="text-sm text-muted-foreground">
          {canPublish && targets.length === 0
            ? "Para programar, ligue a página ou o Instagram do cliente em Configurações › Integrações › Páginas e Instagram."
            : "Ainda não foi programado. Depois de aprovado, use “Programar publicação” para sair no Facebook e no Instagram do cliente."}
        </p>
      )}
    </Section>
  );
}
