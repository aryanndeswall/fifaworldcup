#!/bin/bash
# ponytail: Skip Vercel build if changes do not affect target app or common packages
PROJECT=$1
if [ -z "$VERCEL_GIT_PREVIOUS_SHA" ]; then
  echo "Initial build. Proceeding."
  exit 1
fi
git diff --quiet $VERCEL_GIT_PREVIOUS_SHA HEAD -- packages/ package.json pnpm-lock.yaml pnpm-workspace.yaml
COMMON_CHANGED=$?
git diff --quiet $VERCEL_GIT_PREVIOUS_SHA HEAD -- apps/$PROJECT/
PROJECT_CHANGED=$?
if [ $COMMON_CHANGED -eq 1 ] || [ $PROJECT_CHANGED -eq 1 ]; then
  echo "Changes detected in packages/ or apps/$PROJECT. Proceeding with build."
  exit 1
else
  echo "No relevant changes. Skipping build."
  exit 0
fi
