<script>
  import { onMount } from "svelte";
  import config from "../data/config.json";
  import { LANGS, currentLang, setLang } from "../utils/lang";
  export let segment;
  // Exported HTML is Indonesian; the real choice is known only in the browser.
  let lang = "id";
  onMount(() => (lang = currentLang()));
</script>

<nav>
  <div class="container">
    {#if config["status-website"] && config["status-website"].logoUrl}
      <div>
        <a href={config["status-website"].logoHref || config.path} class="logo">
          {#if config["status-website"] && !config["status-website"].hideNavLogo}
            <img alt="" src={config["status-website"].logoUrl} />
          {/if}
          {#if config["status-website"] && !config["status-website"].hideNavTitle}
            <div>{config["status-website"].name}</div>
          {/if}
        </a>
      </div>
    {/if}
    <ul>
      {#if config["status-website"] && config["status-website"].navbar}
        {#each config["status-website"].navbar as item}
          <li>
            <a
              aria-current={segment === (item.href === "/" ? undefined : item.href)
                ? "page"
                : undefined}
              href={item.href.replace("$OWNER", config.owner).replace("$REPO", config.repo)}
              target={item.target || "_self"}>
              {item.title}
            </a>
          </li>
        {/each}
      {/if}
      {#if config["status-website"] && config["status-website"].navbarGitHub && !config["status-website"].navbar}
        <li>
          <a href={`https://github.com/${config.owner}/${config.repo}`}>
            {config.i18n.navGitHub}
          </a>
        </li>
      {/if}
      <li class="lang" role="group" aria-label="Bahasa / Language">
        {#each LANGS as l, i}
          {#if i > 0}<span class="sep" aria-hidden="true">|</span>{/if}
          <button
            type="button"
            class:active={lang === l}
            aria-pressed={lang === l}
            lang={l}
            on:click={() => lang !== l && setLang(l)}>
            {l.toUpperCase()}
          </button>
        {/each}
      </li>
    </ul>
  </div>
</nav>

<style>
  nav {
    font-weight: 300;
    padding: 0 1em;
    margin-bottom: 2rem;
    white-space: nowrap;
    overflow-x: auto;
  }

  ul {
    margin: 0;
    padding: 0;
    display: flex;
    list-style: none;
    align-items: center;
    justify-content: center;
  }

  a {
    text-decoration: none;
    padding: 1.5rem 2rem;
    display: block;
  }

  .logo {
    float: left;
    display: flex;
    align-items: center;
    padding: 0.5rem 0;
    font-weight: bold;
    margin-right: 2rem;
  }
  .logo img {
    margin-right: 1rem;
    height: 3rem;
    border-radius: 0.2rem;
  }
  .lang {
    display: flex;
    align-items: center;
    gap: 0;
    padding-left: 1rem;
  }
  /* 44x44 tap target; the visible label stays small. */
  .lang button {
    background: none;
    border: 0;
    min-width: 44px;
    min-height: 44px;
    padding: 0 0.25rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font: inherit;
    font-size: 0.85rem;
    letter-spacing: 0.04em;
    cursor: pointer;
    color: inherit;
    opacity: 0.55;
  }
  .lang button.active {
    opacity: 1;
    font-weight: 600;
  }
  .lang button:hover {
    opacity: 1;
  }
  .lang button:focus-visible {
    outline: 2px solid #f26726;
    outline-offset: -4px;
  }
  .lang .sep {
    opacity: 0.35;
  }
  .container {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
</style>
