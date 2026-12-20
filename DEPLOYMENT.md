# Vercel deployment check

StrategyVerdict is a Next.js 15 App Router project.

## Deploy

1. Import `DDstar1/StrategyVerdict` into Vercel.
2. Choose the `main` branch and Next.js framework preset.
3. Keep the root directory as `./` and use the default build command (`next build`).
4. Deploy, then check the Vercel deployment logs and open the generated URL.

## Automatic deployments

When the GitHub repository is connected to Vercel, new commits on `main` normally trigger production deployments. This documentation commit can be used to verify that the integration detects new pushes.

## Note

The current MVP uses ESPN-sourced football data and rule-based strategy analysis. It is a prototype, not a validated prediction service. Predictions are not guaranteed outcomes.
