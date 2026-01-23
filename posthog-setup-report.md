# PostHog post-wizard report

The wizard has completed a deep integration of your DevEvent Next.js project. PostHog analytics is now configured to track user engagement with event exploration features, including CTA button clicks and event card interactions. The integration uses the modern `instrumentation-client.ts` approach for Next.js 15.3+ with a reverse proxy to ensure reliable event capture even with ad blockers.

## Integration Summary

The following files were created or modified:

| File | Change Type | Description |
|------|-------------|-------------|
| `.env` | Created | Added PostHog environment variables (API key and EU host) |
| `instrumentation-client.ts` | Created | Client-side PostHog initialization with exception tracking |
| `next.config.ts` | Modified | Added reverse proxy rewrites for EU PostHog ingestion |
| `components/ExploreBtn.tsx` | Modified | Added `explore_events_clicked` event capture |
| `components/EventCard.tsx` | Modified | Added `event_card_clicked` event capture with properties |

## Events Tracked

| Event Name | Description | File |
|------------|-------------|------|
| `explore_events_clicked` | User clicks the 'Explore Events' CTA button on the homepage | `components/ExploreBtn.tsx` |
| `event_card_clicked` | User clicks on an event card to view event details (includes event_title, event_slug, event_location, event_date properties) | `components/EventCard.tsx` |

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

### Dashboard
- [Analytics basics](https://eu.posthog.com/project/118908/dashboard/498365) - Main dashboard with all insights

### Insights
- [Explore Events Button Clicks](https://eu.posthog.com/project/118908/insights/SPh7xITE) - Track CTA engagement over time
- [Event Card Clicks](https://eu.posthog.com/project/118908/insights/rhYF2AvO) - Track event card interactions over time
- [Event Engagement Funnel](https://eu.posthog.com/project/118908/insights/7mC6H0x3) - Conversion from exploring to clicking events
- [Popular Events by Location](https://eu.posthog.com/project/118908/insights/6WDDP8xX) - Breakdown of clicks by event location
- [Event Interest by Title](https://eu.posthog.com/project/118908/insights/gbrdItSs) - Breakdown of clicks by event title

### Agent skill

We've left an agent skill folder in your project at `.claude/skills/nextjs-app-router/`. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.
