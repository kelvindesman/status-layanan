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
  .contact span {
    opacity: 0.85;
  }
  .btn-secondary {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 44px;
    padding: 0 1.1rem;
    border: 1.5px solid #05233d;
    border-radius: 8px;
    color: #05233d;
    background: transparent;
    font-weight: 600;
    text-decoration: none;
    transition: background-color 150ms ease, color 150ms ease;
  }
  .btn-secondary:hover {
    background: #05233d;
    color: #ffffff;
  }
  .btn-secondary:focus-visible {
    outline: 2px solid #f26726;
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .btn-secondary {
      transition: none;
    }
  }
</style>
