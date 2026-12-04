# MosaicLink image uploads

MosaicLink stores uploaded images in Cloudinary and keeps only their secure URLs and Cloudinary public IDs in MongoDB.

## Configure Cloudinary

Create a Cloudinary account, then copy the account's Cloud Name, API Key and API Secret into the backend `server/.env` file:

```env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

Keep these values private. Never add them to frontend variables, commit them, or paste them into public issues. The names are also listed in `server/.env.example` as empty placeholders.

Restart the backend after changing environment variables. If the credentials are missing, upload endpoints return HTTP 503 and ordinary MosaicLink features continue to work.

## Supported images

- JPEG, PNG and WebP.
- Maximum 5 MB per image.
- The API checks the file signature as well as the declared MIME type.
- Cloudinary applies automatic format and quality delivery transformations.
- Business galleries allow up to eight images.

## Upload endpoints

All endpoints require the authenticated MosaicLink session cookie. Uploads use multipart form data with the file field named `image`.

| Purpose | Upload | Remove |
|---|---|---|
| Profile avatar | `POST /api/v1/media/profile/avatar` | `DELETE /api/v1/media/profile/avatar` |
| Profile cover | `POST /api/v1/media/profile/cover` | `DELETE /api/v1/media/profile/cover` |
| Community logo | `POST /api/v1/media/communities/:id/avatar` | `DELETE /api/v1/media/communities/:id/avatar` |
| Community cover | `POST /api/v1/media/communities/:id/cover` | `DELETE /api/v1/media/communities/:id/cover` |
| Business logo | `POST /api/v1/media/businesses/:id/logo` | `DELETE /api/v1/media/businesses/:id/logo` |
| Business cover | `POST /api/v1/media/businesses/:id/cover` | `DELETE /api/v1/media/businesses/:id/cover` |
| Business gallery image | `POST /api/v1/media/businesses/:id/gallery` | `DELETE /api/v1/media/businesses/:id/gallery` |
| Event cover | `POST /api/v1/media/events/:id/cover` | `DELETE /api/v1/media/events/:id/cover` |

For business gallery removal, send the image's `publicId` in the JSON request body.

## Permissions

- Members can manage only their own profile images.
- Community owners and active community moderators can manage community images. Platform moderators and admins can also manage them.
- Business listing submitters can manage their listing images. Platform moderators and admins can also manage them.
- Event organizers can manage their event cover. Platform moderators and admins can also manage it.

When an image is replaced or removed, MosaicLink updates the MongoDB document and then asks Cloudinary to delete the previous asset. If Cloudinary cleanup fails, the application logs the cleanup error without undoing the saved image change.
