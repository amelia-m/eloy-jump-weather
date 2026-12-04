# Pull requests whose edit history still holds the old text

Made 2026-12-01. The eight pull requests below had their descriptions edited that day to take out the lines naming the template work. GitHub keeps each earlier version in the description's edit history, and only you can delete those, in the browser.

## How, on each one

1. Open the pull request.
2. On the description (the first comment box), click the small "edited" link beside the author and date. A list of revisions opens.
3. Click the oldest revision, then "Options" (top right of the diff that opens), then "Delete revision from history". Confirm.
4. Repeat until only the newest revision is left. The newest one is the edited text and stays.

I could not read the edit histories from the session (GitHub's REST API does not serve them), so I do not know how many revisions each has: delete every one but the newest.

## The list

| Pull request | What was edited | Also has a title-change event |
|---|---|---|
| [#315](https://github.com/amelia-m/lspc-weather/pull/315) | title; one bullet removed | yes |
| [#316](https://github.com/amelia-m/lspc-weather/pull/316) | three words removed from one bullet | no |
| [#319](https://github.com/amelia-m/lspc-weather/pull/319) | title; one bullet removed | yes |
| [#336](https://github.com/amelia-m/lspc-weather/pull/336) | title; one bullet removed | yes |
| [#339](https://github.com/amelia-m/lspc-weather/pull/339) | title; one bullet removed | yes |
| [#340](https://github.com/amelia-m/lspc-weather/pull/340) | one clause removed from one bullet | no |
| [#341](https://github.com/amelia-m/lspc-weather/pull/341) | one clause removed from one bullet | no |
| [#343](https://github.com/amelia-m/lspc-weather/pull/343) | title; one bullet removed | yes |

## What deleting revisions does not remove

- **The title-change events** on #315, #319, #336, #339 and #343. Each timeline shows a line "changed the title", with the old title struck through. There is no button to delete those; only GitHub's support could, and you chose not to ask.
- **Each pull request's "Files changed" and "Commits" tabs**, which still show the old commits, the plan's files among them.

## Left as it is, on purpose

#319 still has a bullet on `docs/axis-conditions-tool.md`, which names Skydive Arizona. That document is about this app and is still in the repository.
