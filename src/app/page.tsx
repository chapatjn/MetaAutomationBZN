import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
};

/**
 * Dashboard home page.
 * Provides at-a-glance stats and navigation cards to the main features.
 */

const features = [
  {
    href: "/upload",
    title: "Upload & Schedule",
    titleEs: "Subir & Programar",
    description:
      "Upload images, generate AI captions and variations, then schedule posts to Instagram and Facebook.",
    descriptionEs:
      "Sube imágenes, genera subtítulos y variaciones con IA, luego programa publicaciones.",
    icon: "📸",
    cta: "Go to Upload",
    accent: "from-bzn-green to-bzn-teal",
  },
  {
    href: "/posts",
    title: "Scheduled Posts",
    titleEs: "Publicaciones Programadas",
    description:
      "View and manage all scheduled and published posts across Instagram and Facebook.",
    descriptionEs:
      "Visualiza y gestiona todas las publicaciones programadas y publicadas.",
    icon: "📅",
    cta: "View Posts",
    accent: "from-bzn-teal to-bzn-green-light",
  },
];

const stats = [
  { label: "Posts This Week", labelEs: "Posts esta semana", value: "—" },
  { label: "Scheduled", labelEs: "Programados", value: "—" },
  { label: "Published", labelEs: "Publicados", value: "—" },
  { label: "Platforms", labelEs: "Plataformas", value: "2" },
];

export default function DashboardPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-12">
      {/* Hero / brand header */}
      <section className="text-center space-y-4 pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          Internal Tool · Nicoya Peninsula, Costa Rica
        </div>

        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
          <span className="gradient-text">Blue Zones Nicoya</span>
          <br />
          <span className="text-foreground/80 text-3xl md:text-4xl font-semibold">
            Meta Automation Dashboard
          </span>
        </h1>

        <p className="text-muted-foreground max-w-2xl mx-auto text-base leading-relaxed">
          AI-powered social media scheduling for Instagram &amp; Facebook.
          Generate captions with Claude, create image variations with fal.ai,
          and publish directly to Meta via the Graph API.
        </p>
        <p className="text-muted-foreground/60 text-sm italic">
          Longevidad · Bienestar · Comunidad · Naturaleza
        </p>
      </section>

      {/* Quick stats */}
      <section>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="glass-card p-4 text-center">
              <p className="text-2xl font-bold text-primary">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              <p className="text-xs text-muted-foreground/50 italic">
                {stat.labelEs}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature cards */}
      <section>
        <h2 className="text-xl font-semibold text-foreground/80 mb-5">
          Quick Actions
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {features.map((feature) => (
            <Link
              key={feature.href}
              href={feature.href}
              className="glass-card p-6 group hover:border-primary/40 transition-all duration-200 hover:shadow-lg hover:shadow-primary/5"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.accent} flex items-center justify-center text-2xl flex-shrink-0 group-hover:scale-105 transition-transform`}
                >
                  {feature.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-muted-foreground/60 italic mb-2">
                    {feature.titleEs}
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <span className="text-xs font-medium text-primary group-hover:underline">
                  {feature.cta} →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Workflow overview */}
      <section className="glass-card p-6">
        <h2 className="font-semibold text-foreground/80 mb-4">
          How It Works
        </h2>
        <ol className="space-y-3">
          {[
            {
              step: "1",
              en: "Upload an image — it's stored securely in Supabase Storage.",
              es: "Sube una imagen — se almacena de forma segura en Supabase.",
            },
            {
              step: "2",
              en: "Generate AI image variations using fal.ai Flux models.",
              es: "Genera variaciones con IA usando los modelos Flux de fal.ai.",
            },
            {
              step: "3",
              en: "Generate a bilingual caption with Claude using the Blue Zones Nicoya brand voice.",
              es: "Genera un pie de foto bilingüe con Claude en la voz de marca BZN.",
            },
            {
              step: "4",
              en: "Select your platform (Instagram, Facebook, or Both) and set a schedule time.",
              es: "Elige tu plataforma y establece la hora de publicación.",
            },
            {
              step: "5",
              en: "Publish immediately or schedule via the Meta Graph API.",
              es: "Publica de inmediato o programa a través de la API de Meta.",
            },
          ].map(({ step, en, es }) => (
            <li key={step} className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                {step}
              </span>
              <div>
                <p className="text-sm text-foreground/80">{en}</p>
                <p className="text-xs text-muted-foreground/60 italic">{es}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
