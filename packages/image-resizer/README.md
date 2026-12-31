# image-resizer

Cloud Run service that creates resized WebP files when a raw image is uploaded.

```text
gs://SOURCE_BUCKET/images/photo.jpg (private)
  -> "file created" event -> Eventarc / Pub/Sub -> image-resizer
  -> gs://TARGET_BUCKET/resized-images/photo-{2000,1200,800,400}.webp (public)
```

- Accepts JPEG, PNG, GIF, and WebP. Animation is kept, and photos are rotated
  according to their EXIF orientation. Other file types are skipped with a
  warning in the logs.
- Images are never enlarged, but all four files are always written.
- Subfolders are not kept in the output name. If two raw images would write the
  same files (`photo.jpg` and `photo.png`), the first one is kept and an error
  is logged for the second.
- A failed image is retried, then moved to the dead-letter queue.

## Settings

| Variable | Default | Description |
| --- | --- | --- |
| `SOURCE_BUCKET` | required | Private bucket with raw images |
| `TARGET_BUCKET` | required | Public bucket for resized images; must be a different one |
| `SOURCE_FOLDER` | `images` | Other folders are ignored |
| `TARGET_FOLDER` | `resized-images` | Must match `IMAGES_RESIZED_URL` in the CMS |
| `TARGET_SIZES` | `2000,1200,800,400` | Widths; must match the sizes in the CMS `Photo` list |
| `SLACK_LOG_HOOK` | none | Posts one message per image |

## Development

From the repository root:

```bash
yarn workspace www-image-resizer test
yarn workspace www-image-resizer type-check
yarn workspace www-image-resizer build
```

## Deployment

The scripts deploy to the `www-reporter` project in `asia-east1`. Run them from
`packages/image-resizer`, signed in to `gcloud` with permission to manage that
project. They change real resources immediately; there is no preview mode.

### 1. Prerequisites

Set up the project first with `projects/www-reporter` in the
`gcp-infrastructure` repository. It creates the image repository, the service
accounts, and both buckets, and gives the resizer access to them. dev and staging
share the nonprod accounts.

Bucket names are set in `deploy/env.{dev,staging,prod}.public.yaml` and must
match that repository.

### 2. First deployment

```bash
ENV=dev ./deploy/setup-infra.sh    # APIs, and check prerequisites
ENV=dev ./deploy/deploy.sh         # build and deploy to Cloud Run
ENV=dev ./deploy/setup-pubsub.sh   # events, retries, dead-letter queue
```

Each script can be run again safely. In a new project, permissions can take a
few minutes to work; if `setup-pubsub.sh` stops for that reason, run it again.

### 3. Check it

```bash
gcloud storage cp photo.jpg gs://www-reporter-dev-raw-images/images/resizer-test.jpg
gcloud storage ls 'gs://www-reporter-dev-public-images/resized-images/resizer-test-*'
```

### Later deployments

Run `deploy.sh` again. Settings it does not receive return to their defaults, so
pass `MAX_INSTANCES` and `ENABLE_SLACK` every time you need them:

```bash
ENV=prod MAX_INSTANCES=20 ./deploy/deploy.sh   # for the bulk image copy
```

To turn on Slack messages, run `deploy/create-secrets.sh` once, then deploy with
`ENABLE_SLACK=true`. Leave it off during the bulk image copy.

## Failed images

An image that fails five times is kept in the dead-letter queue for 7 days. No
alert is set up for this queue. To look at it without removing anything:

```bash
gcloud pubsub subscriptions pull dev-image-resizer-dlq-sub \
  --project=www-reporter --limit=10 --format=json
```

After fixing the cause, upload the raw image again to retry it.
