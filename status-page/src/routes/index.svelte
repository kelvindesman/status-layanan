<script>
  import snarkdown from "snarkdown";
  import ActiveIncidents from "../components/ActiveIncidents.svelte";
  import ActiveScheduled from "../components/ActiveScheduled.svelte";
  import Incidents from "../components/Incidents.svelte";
  import LiveStatus from "../components/LiveStatus.svelte";
  import Scheduled from "../components/Scheduled.svelte";
  import config from "../data/config.json";

  let title = "Status";
  try {
    title = config["status-website"].name;
  } catch (error) {}
</script>

<svelte:head>
  <title>{title}</title>
</svelte:head>

<header>
  {#if config["status-website"]}
    {#if config["status-website"].introTitle}
      <h1>
        {@html snarkdown(config["status-website"].introTitle)}
      </h1>
    {/if}
    {#if config["status-website"].introMessage}
      <p class="lead">
        {@html snarkdown(config["status-website"].introMessage)}
      </p>
    {/if}
    {#if config["status-website"].contactHref}
      <!-- Yuki Tera fork: secondary contact CTA -->
      <div class="contact">
        <span>{config["status-website"].contactText}</span>
        <a
          class="btn-secondary"
          href={config["status-website"].contactHref}
          target="_blank"
          rel="noopener">
          {config["status-website"].contactLabel}
          <span aria-hidden="true">→</span>
        </a>
      </div>
    {/if}
  {/if}
</header>

<ActiveIncidents />
<ActiveScheduled />
<LiveStatus />
<Scheduled />
<Incidents />

<style>
  p.lead {
    font-size: 110%;
  }
  header {
    margin-bottom: 2rem;
  }
  .contact {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem 1rem;
    margin-top: 1.25rem;
  }
  .contact > span {
    opacity: 0.85;
  }
  /* Same surface as the status cards: card background, 1px card border, 0.2rem radius. */
  .btn-secondary {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-height: 44px;
    padding: 0 1rem;
    border: 1px solid var(--card-border-color);
    border-radius: 0.2rem;
    background: var(--card-background-color);
    color: var(--body-text-color);
    font-size: 0.95rem;
    font-weight: 500;
    text-decoration: none;
    transition: border-color 150ms ease;
  }
  .btn-secondary span {
    display: inline-block;
    color: #f26726;
    opacity: 1;
    transition: transform 150ms ease;
  }
  .btn-secondary:hover {
    border-color: var(--body-text-color);
  }
  .btn-secondary:hover span {
    transform: translateX(2px);
  }
  .btn-secondary:focus-visible {
    outline: 2px solid #f26726;
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .btn-secondary,
    .btn-secondary span {
      transition: none;
    }
  }
</style>
