import { blogs } from "@/public/data/blogs";
import { notFound } from "next/navigation";
import Image from "next/image";
import Script from "next/script";
import Link from "next/link";

export async function generateStaticParams() {
  return blogs.map((blog) => ({
    slug: blog.slug,
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;

  const blog = blogs.find((item) => item.slug === slug);

  if (!blog) {
    return {};   
  }

  return {
    title: blog.metaTitle || blog.title,
    description: blog.metaDescription,
    keywords: blog.keywords,
    alternates: {
      canonical: `https://www.studyinlatvia.in/blogs/${slug}`,
    },
    openGraph: {
      type: "article",
      title: blog.metaTitle || blog.title,
      description: blog.metaDescription,
      url: `https://www.studyinlatvia.in/blogs/${slug}`,
      images: [
        {
          url: blog.image,
          width: 1200,
          height: 630,
          alt: blog.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: blog.metaTitle || blog.title,
      description: blog.metaDescription,
      images: [blog.image],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function BlogPage({ params }) {
  const { slug } = await params;

  const blog = blogs.find(
    (item) => item.slug === slug
  );

  if (!blog) {
    notFound();
  }

  const blogSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BlogPosting",
      "@id": `https://www.studyinlatvia.in/blogs/${slug}#article`,
      headline: blog.title,
      description: blog.metaDescription,
      image: [blog.image],
      author: {
        "@type": "Organization",
        name: "Study in latvia",
      },
      publisher: {
        "@type": "Organization",
        name: "Study in latvia",
        logo: {
          "@type": "ImageObject",
          url: "https://www.studyinlatvia.in/images/logos/logo.png",
        },
      },
      datePublished: blog.date,
      dateModified: blog.date,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": `https://www.studyinlatvia.in/blogs/${slug}`,
      },
    },

    {
      "@type": "BreadcrumbList",
      "@id": `https://www.studyinlatvia.in/blogs/${slug}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://www.studyinlatvia.in",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Blogs",
          item: "https://www.studyinlatvia.in/blogs",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: blog.title,
          item: `https://www.studyinlatvia.in/blogs/${slug}`,
        },
      ],
    },

    {
      "@type": "FAQPage",
      mainEntity: blog.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ],
};

  return (
    <>
    <section className="py-10 px-5">
      <div className="container mx-auto max-w-4xl">
        <Image
          src={blog.image}
          alt={blog.title}
          className="w-full rounded-xl"
          width={720}
          height={540}
        />
        <h1 className="text-4xl font-bold font-aino mt-8">
          {blog.title}
        </h1>
        <p className="text-gray-500 mt-4 text-inter text-justify">
          {blog.date}
        </p>
      {blog.sections.map((section, index) => {
        if (section.type === "image") {
          return (
            <Image
              key={index}
              src={section.content}
              alt={section.text}
              className="w-full rounded-xl mt-3"
              width={720}
              height={540}
            />
          );
        }

        if (section.type === "heading") {
          return (
            <h2
              key={index}
              className="mt-10 text-2xl md:text-3xl font-semibold font-aino text-primary"
            >
              {section.content}
            </h2>
          );
        }

        if (section.type === "subheading") {
          return (
            <h3
              key={index}
              className="mt-6 text-lg md:text-xl text-primary text-aino"
            >
              {section.content}
            </h3>
          );
        }

        if (section.type === "paragraph") {
          return (
            <p
              key={index}
              className="mt-4 text-justify text-gray-700 leading-8 font-inter"
            >
              {Array.isArray(section.content)
                ? section.content.map((item, i) => {
                    if (item.type === "text") {
                      return <span key={i}>{item.text}</span>;
                    }

                    if (item.type === "link") {
                      return (
                        <Link
                          key={i}
                          href={item.href}
                          target={item.target === true ? "_blank": "_self"}                          className="text-primary font-medium hover:underline"
                        >
                          {item.text}
                        </Link>
                      );
                    }

                    return null;
                  })
                : section.content}
            </p>
          );
        }

        if (section.type === "table") {
          return (
            <div key={index} className="my-5">
              {section.title && (
                <h3 className="mb-4 text-xl font-semibold text-gray-900 font-inter">
                  {section.title}
                </h3>
              )}

              <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-sm">
                <table className="w-full border-collapse text-left font-inter">
                  <tbody>
                    {section.content.map((row, rowIndex) => (
                      <tr
                        key={rowIndex}
                        className={
                          rowIndex === 0
                            ? "bg-primary text-white"
                            : rowIndex % 2 === 0
                            ? "bg-primary/5"
                            : "bg-white"
                        }
                      >
                        {row.items.map((item, cellIndex) => {
                          const Cell = rowIndex === 0 ? "th" : "td";

                          return (
                            <Cell
                              key={cellIndex}
                              className="border-b border-gray-200 px-5 py-4 text-sm leading-6"
                            >
                              {item}
                            </Cell>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }

      if (section.type === "list") {
        return (
          <ul
            key={index}
            className="mt-5 space-y-3 rounded-2xl bg-primary/5 p-5"
          >
            {section.items.map((item, itemIndex) => (
              <li
                key={itemIndex}
                className="flex items-start gap-3 text-gray-700 font-inter"
              >
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />

                <span className="leading-7">
                  {typeof item === "string" ? (
                    item
                  ) : (
                    <>
                      {item.title && (
                        <strong className="font-semibold text-gray-900">
                          {item.title}
                        </strong>
                      )}

                      {item.description && (
                        <span> {item.description}</span>
                      )}
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        );
      }
      return null;
    })}
        <div className="mt-10">
          {blog?.faqs?.length > 0 && <h2 className="mt-10 text-2xl md:text-3xl font-semibold font-aino text-primary mb-5">
            FAQs
          </h2>}

          {blog.faqs.map((faq, index) => (
            <div key={index} className="mt-5">
              <h3 className="font-semibold font-roboto">
                {`Q.${index + 1}`}&nbsp;{faq.question}
              </h3>

              <p className="font-inter text-justify mt-2">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
      <Script
        id="blog-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(blogSchema),
        }}
      />
    </>
  );
}