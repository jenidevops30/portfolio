const writingTopics = [
  {
    title: "AWS & Cloud Operations",
    description: "Practical notes on EC2, networking, storage, databases, scaling and day-to-day cloud operations.",
  },
  {
    title: "CI/CD & Automation",
    description: "Build pipelines, deployment workflows, infrastructure automation and lessons from delivery work.",
  },
  {
    title: "Linux & Troubleshooting",
    description: "Command-line investigations, server administration, debugging approaches and operational runbooks.",
  },
  {
    title: "Kubernetes & Reliability",
    description: "Hands-on cluster learning, observability, incident analysis and reliability engineering concepts.",
  },
];

const latestArticle = {
  title: "Troubleshooting HTTP 502 Errors Behind an AWS Application Load Balancer",
  description:
    "A practical investigation of ALB-generated 502 responses, target health, connection handling and the checks that help isolate issues between the load balancer and application.",
  url: "https://jenidevops.hashnode.dev/troubleshooting-http-502-errors-behind-an-aws-application-load-balancer",
};

const Blog = () => (
  <section id="blog">
    <div className="container">
      <div className="section-label">Notes &amp; Knowledge Sharing</div>
      <h2 className="section-title">Technical Writing</h2>
      <p className="section-intro">
        Practical engineering notes, troubleshooting walkthroughs and lessons from cloud
        infrastructure and DevOps work.
      </p>

      <div className="writing-topic-grid">
        {writingTopics.map((topic) => (
          <article className="writing-topic-card" key={topic.title}>
            <h3>{topic.title}</h3>
            <p>{topic.description}</p>
          </article>
        ))}
      </div>

      <article className="blog-empty-state">
        <div className="blog-empty-copy">
          <span className="blog-status">Latest article · Hashnode</span>
          <h3>{latestArticle.title}</h3>
          <p>{latestArticle.description}</p>
        </div>
        <a
          className="btn-outline blog-empty-action"
          href={latestArticle.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Read article: ${latestArticle.title} (opens in a new tab)`}
        >
          Read article
        </a>
      </article>
    </div>
  </section>
);

export default Blog;
