/**
 * shadcn/ui components registry.
 *
 * shadcn/ui components are NOT installed as a regular npm package.
 * Each component must be added individually using the shadcn CLI:
 *
 *   npx shadcn@latest init
 *   npx shadcn@latest add button
 *   npx shadcn@latest add input
 *   npx shadcn@latest add textarea
 *   npx shadcn@latest add badge
 *   npx shadcn@latest add card
 *   npx shadcn@latest add select
 *   npx shadcn@latest add tabs
 *   npx shadcn@latest add toast
 *   npx shadcn@latest add tooltip
 *   npx shadcn@latest add separator
 *   npx shadcn@latest add label
 *
 * After running the above commands, components will be generated under:
 *   src/components/ui/button.tsx
 *   src/components/ui/input.tsx
 *   ... etc.
 *
 * This index file provides convenient re-exports once those files exist.
 *
 * Until the CLI has been run, the custom components in src/components/
 * use inline Tailwind classes as fallbacks so the app compiles without
 * the generated shadcn files.
 */

// Uncomment these exports after running `npx shadcn@latest add <component>`:
//
// export { Button, buttonVariants } from "./button";
// export { Input } from "./input";
// export { Textarea } from "./textarea";
// export { Badge, badgeVariants } from "./badge";
// export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";
// export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
// export { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
// export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";
// export { Separator } from "./separator";
// export { Label } from "./label";

export {};
