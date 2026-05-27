# Minimal repro: TS regressions in vue-router 5.0.7 + @nuxtjs/i18n 10.4.0

## Summary

Two type-only regressions surface when bumping `vue-router` 5.0.6 → 5.0.7
(patch) and/or `@nuxtjs/i18n` 10.2.3 → 10.4.0 (minor) under Nuxt's
`experimental.typedPages` + `i18n.experimental.typedPages`:

1. **TS2590** — `withDefaults(defineProps<BAlertProps & {...}>(), {...})` in a
   plain Vue component fails with *"Expression produces a union type that is
   too complex to represent"*. `BAlertProps` transitively pulls in
   `RouteLocationRaw`, which under typedPages becomes a wide union; either
   bump in isolation pushes TS past its complexity limit.

2. **TS2339** — `useRoute().params.<key>` in a shared composable fails with
   *"Property '<key>' does not exist on type 'Record<never, never> | ...'"*.
   The `Record<never, never>` member is contributed by parameter-less routes
   (e.g. `/`), and i18n's locale-prefixed strategy multiplies entries. Only
   `vue-router` 5.0.7 introduces this.

Runtime behavior is unchanged; both are purely TS regressions in
experimental typed-router output.

## Reproduce

```bash
pnpm install
pnpm typecheck
```

## Project shape

- `app/pages/index.vue` — no params (contributes the `Record<never, never>`)
- `app/pages/items/[id].vue` — `id` param
- `app/pages/users/[userId].vue`, `app/pages/posts/[postId]/comments/[commentId].vue`, `app/pages/admin/*.vue`, `app/pages/route1..60/[paramN].vue` — bulk routes to widen the typed-route union enough to push `withDefaults(defineProps<BAlertProps & ...>)` past TS's complexity limit
- `app/components/Alert.vue` — `withDefaults(defineProps<BAlertProps & {...}>())` (TS2590 site)
- `app/composables/useItemId.ts` — reads `route.params.id` (TS2339 site)
- `nuxt.config.ts` — `experimental.typedPages: true` + `i18n.experimental.typedPages: true`, locales `en` + `nl`, `strategy: 'prefix_except_default'`

## Bisect

| @nuxtjs/i18n | vue-router | typecheck                                  |
| ------------ | ---------- | ------------------------------------------ |
| 10.2.3       | 5.0.6      | **PASS**                                   |
| 10.4.0       | 5.0.6      | TS2590                                     |
| 10.2.3       | 5.0.7      | TS2590 + TS2339 + TS18046 (`route` is `unknown`) |
| 10.4.0       | 5.0.7      | TS2590 + TS2339                            |

→ Each bump alone causes TS2590. `vue-router` 5.0.7 alone additionally
breaks `route.params` access (TS2339) and `useRoute()` page typing
(TS18046). The i18n 10.4 bump papers over the `unknown` regression but not
the params one.

## Failure (both bumped)

```
app/components/Alert.vue(4,1): error TS2590:
  Expression produces a union type that is too complex to represent.

app/composables/useItemId.ts(3,27): error TS2339:
  Property 'id' does not exist on type
  'Record<never, never> | { id: string } | … 180 more … | { … }'.
    Property 'id' does not exist on type 'Record<never, never>'.
```

## Why this matters

- Component libraries that re-export `RouteLocationRaw`-shaped props
  (BootstrapVueNext, Naive UI, etc.) become unusable in `withDefaults`
  contexts once the host project has many typed routes.
- Composables shared across routes can't read `route.params.<key>` without
  a typed-route narrowing (`useRoute('routeName')`) or a `as` cast.
- Both regressions ship in patch/minor bumps because typedPages/typed-router
  are flagged experimental.
