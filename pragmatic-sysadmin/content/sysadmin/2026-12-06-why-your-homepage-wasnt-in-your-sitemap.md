---
title: "Why your homepage wasn't in your sitemap"
date: 2026-12-06
draft: true
description: "Your sitemap can list 98 URLs, every one of them indexable, and still not mention your homepage. Here is the one Hugo setting that hides it, and how to find yours."
tags: ["hugo", "blogging", "static-sites", "seo", "troubleshooting"]
categories: ["System administration"]
author: "Pragmatic Sysadmin"
showToc: false
reviewed: false
no_publish: true
aiAssisted: true
blogforge:
  provider: assistant
  model: "MiniMax-M3"
  generated_at: "2026-12-06T00:30:00Z"
  attempts: 1
  style_score: 100
  topic: "Why a Hugo sitemap silently omits pages that render perfectly"
---

My sitemap had 98 URLs in it. Every one of them was a real page, returned 200, and told Google it was welcome in the index.

It didn't contain my homepage.

It didn't contain the app I started building in June, or the page I send new visitors to. Somewhere in that list were 33 posts, 20 tool pages and three games, and the front door was nowhere on it.

Nothing was broken. The build was green, every page rendered, Google loaded them all. They'd never been listed anywhere, and a page nobody lists is a page Google has to guess the address of.

<!--more-->

## The sitemap was a template that could only see Hugo's pages

The `public/sitemap.xml` wasn't Hugo's built-in one. It was a custom template, and the important line was this:

```go-html-template
{{- range .Data.Pages -}}
{{- if and (ne .Section "tags") (ne .Section "categories") (ne .Layout "search") -}}
<url>
  <loc>{{ .Permalink }}</loc>
```

Every URL came from `.Data.Pages`, which is a list of Hugo pages. Hugo pages are the things you write in `content/`.

Your template probably already knows that. If you list any static files by hand — and you should, because Hugo copies them into the build verbatim — you've already worked around this. I list 13 browser tools from `catalog/tools.yaml`, and the three game pages the same way.

So the template knew that static files don't show up in `.Data.Pages`. It'd never applied that knowledge to your homepage.

## Hugo will render a page and then hide it from every collection

Four of my pages carried this in their front matter:

```yaml
build:
  list: false
```

I measured it, because I wanted to know what the setting does rather than what I'd assumed:

| Front matter | Rendered to `public/`? | In `.Site.RegularPages`? | In the sitemap? |
|---|---|---|---|
| nothing | yes | yes | yes |
| `build: {list: false}` | **yes** | **no** | **no** |
| `build: {list: false, render: true}` | yes | no | no |

The page builds. It returns 200. It's got a title, a canonical URL and a description. And it's invisible to every page collection Hugo has, including the one your sitemap template is reading.

The `render: true` sitting next to `list: false` does nothing. I removed it and the page still built. `list: false` alone renders the page and drops it out of `.Data.Pages`.

I'd put it there to keep a page out of a list. The cost was that it also kept it out of the sitemap, and I didn't find out for months.

## A static file isn't a Hugo page at all

`/buddy/` is `static/buddy/index.html`. Hugo copies it into the build byte for byte. It has no front matter, no `.Permalink`, no `.Lastmod`, and it never enters any page collection — so it could never appear in a sitemap built from `.Data.Pages`, no matter how you write the template.

Same goes for the games hub, the two games under it, the Linux cheat sheet, and two games of my own.

Seven pages, no canonical tag, no meta description. They were the pages I'd written by hand, which is exactly why nobody noticed they were invisible.

## Find them by comparing what you built against what you listed

The audit is unglamorous, and you can do it in an afternoon. Walk `public/`, parse each page's robots meta and canonical tag, and compare the set against the `<loc>` entries in your sitemap.

Two things will trip you up.

Minification strips attribute quotes, so `name="robots"` becomes `name=robots`. If you `grep` for the quoted form you'll find nothing and you'll conclude the page hasn't got a robots directive.

And a page can carry two of them. My tag and category pages had `index, follow` from the head partial and `noindex, follow` from a later one. Google honours the most restrictive tag, so they really were kept out of the index — but the comment in my own sitemap template said "noindex,follow (correctly)", and I believed the comment instead of the HTML.

That's the same lesson as [reading logs like a detective](/sysadmin/2025-12-17-the-art-of-reading-logs-like-a-detective-finding-needles-in-haystacks/): the artifact tells you what happened. The comment tells you what somebody hoped would happen.

## The fix was a list for the pages Hugo can't see

I added `catalog/sitemap-extra.yaml`, next to the file that already lists my tools, and pointed the template at it:

```yaml
pages:
  - path: "/"
    changefreq: "daily"
    priority: "1.0"
  - path: "/buddy/"
    changefreq: "weekly"
    priority: "0.9"
```

Eleven entries: the homepage, Buddy, `/start-here/`, the newsletter and its archive, the cheat sheet, the games, and one game that nothing linked to.

My sitemap went from 98 URLs to 106. Every page that renders is listed now, and the only ones still excluded are the ones I can name and explain.

Google reads up to 50,000 URLs from a sitemap and caps the file at 50 MB. At 106 URLs you're nowhere near either limit, so you never had a reason to be economical about what you list. Once the list is right, your deploy hands all of it to IndexNow in 1 request and the search engines come and look.

I gave the seven static pages a canonical URL and a meta description at the same time. The canonical says out loud what the absence of one only implied: this is the real address of this page.

## The pages you leave out need a reason next to them

Listing every URL is as useless as listing none. My 404 handler, the Search Console verification file and a post-signup confirmation page don't have any business in a sitemap.

The tag and category pages don't need an entry, because their robots directive already keeps them out — Google honours the most restrictive tag, so the two conflicting metas I'd had resolve themselves in Google's favour.

The rest do, and each one carries its reason next to it:

```python
EXCLUDED = {
    "/404.html": "404 handler -- Google wants these out of the sitemap",
    "/newsletter/thank-you/": "post-signup confirmation, nothing to search for",
    "/isanpaiva.html": "Father's Day card, only ever shown inside an iframe",
    "/google258c5541cd373164.html": "Search Console verification file",
    "/posts/5-conversations-aging-parent-online-safety/google258c5541cd373164.html":
        "Search Console verification file",
}
```

A list of excluded paths with no reasons is a list that grows. In 6 months nobody will remember why the Father's Day card is on it, nobody dares to remove it, and your sitemap quietly stops matching your site.

## Then I wrote a check, and it had three bugs of its own

A check that compares your built pages against your sitemap is easy to write. Then you've got to prove it can fail.

My first version couldn't. It took 3 separate bugs to get there.

`themes/PaperMod` is a git submodule, and `git worktree add` leaves that directory empty. Hugo then built 64 pages instead of 600 — no section pages, no taxonomy pages — and my check reported every one of them as covered. It was passing over the wreckage.

The affiliate check had the same shape. "No affiliate links found" isn't a site with no links, it's a site that wasn't really built, and it exited 0.

The third was my favourite. The script ended with:

```python
if untracked or warnings:
```

`warnings` was never assigned and never imported. It only worked because `or` short-circuits: while some merchant still lacked a code, the right-hand side wasn't evaluated. The day amazon, digitalocean and vultr got their codes — and `untracked` became empty — the script would've raised a `NameError` and failed your build for no reason at all.

None of those three would've been caught by a check that only ever runs on the happy path.

The fix was to make the check fail on a build that isn't the real build, and to prove it by deleting one entry from the list, rebuilding, and watching it name the missing page.

Which is the whole argument for writing it. [Hope is not a strategy](/sysadmin/2025-12-12-the-friday-backup-audit-because-hope-is-not-a-strategy/), and a check that has never gone red is a check you're hoping with.

One practical warning: put the check early in your build, not at the end. My deploy also submits the sitemap to Search Console and inspects 60 URLs, which takes more than 6 minutes and holds the deploy lock the whole time. A check that fails in 2 seconds should fail in 2 seconds.

## The checklist

If your site is static and you aren't sure what Google can find:

- Print the number of URLs in your sitemap and the number of HTML files in your build. If the second is much larger, something is missing.
- Walk the built pages and compare every canonical against the sitemap.
- `grep` your content for `list: false`. Each of those pages renders and goes unlisted.
- List static pages by hand, in one file next to the sitemap template, rather than scattering them through it.
- Give every static page a canonical URL and a description.
- Write the check, then break something on purpose and watch it fail.

*Check that your sitemap lists the pages you would be annoyed to lose.*
