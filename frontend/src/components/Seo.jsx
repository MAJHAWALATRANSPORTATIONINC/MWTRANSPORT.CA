import { Helmet } from "react-helmet-async";

const BASE = "https://majhawalatransport.com";

export default function Seo({ title, description, path }) {
  const url = `${BASE}${path}`;
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${BASE}/images/truck-photo.jpg`} />
      <meta property="og:image:width" content="1500" />
      <meta property="og:image:height" content="844" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${BASE}/images/truck-photo.jpg`} />
    </Helmet>
  );
}
