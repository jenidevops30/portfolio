const productionLayers = [
  {
    title: "Traffic & DNS",
    items: ["Route 53", "Cloudflare"],
    detail: "DNS, edge traffic handling, and application entry points.",
  },
  {
    title: "Load balancing",
    items: ["Application Load Balancer"],
    detail: "Distributes incoming application traffic across the EC2 fleet.",
  },
  {
    title: "Application compute",
    items: ["Amazon EC2", "Auto Scaling Groups", "Apache · PHP-FPM"],
    detail: "Linux-based application servers with managed capacity and PHP runtime services.",
  },
  {
    title: "Data & operations",
    items: ["Amazon RDS", "Amazon VPC", "Amazon CloudWatch"],
    detail: "Managed relational database, network boundaries, metrics, and operational visibility.",
  },
];

const deliveryExamples = [
  {
    title: "Android application builds",
    tools: ["Git", "Jenkins", "Build & tests", "SonarQube", "JFrog Artifactory"],
    detail: "A professional CI workflow for building Android artifacts, running quality analysis, and publishing build outputs.",
  },
  {
    title: "Web application delivery",
    tools: ["GitLab CI/CD", "Next.js", "Build", "Deployment"],
    detail: "A separate delivery workflow used for a Next.js company website. Exact environments and deployment targets are intentionally not inferred here.",
  },
];

const Architecture = () => (
  <section id="architecture">
    <div className="container">
      <div className="section-label">Infrastructure & Delivery</div>
      <h2 className="section-title">How Production Systems Are Operated</h2>
      <p className="section-intro">
        My current production infrastructure experience is centred on AWS virtual machines,
        managed networking and databases, and Linux application services. CI/CD examples below
        are shown separately because they come from different professional projects.
      </p>

      <div className="arch-card architecture-real">
        <h3 className="arch-subtitle">AWS production infrastructure — simplified view</h3>
        <div className="production-layers">
          {productionLayers.map((layer, index) => (
            <div className="production-layer-wrap" key={layer.title}>
              <div className="production-layer">
                <div className="production-layer-heading">
                  <span className="production-layer-index">0{index + 1}</span>
                  <h4>{layer.title}</h4>
                </div>
                <div className="production-layer-items">
                  {layer.items.map((item) => <span className="production-layer-item" key={item}>{item}</span>)}
                </div>
                <p>{layer.detail}</p>
              </div>
              {index < productionLayers.length - 1 && <div className="production-layer-connector" aria-hidden="true">↓</div>}
            </div>
          ))}
        </div>
        <p className="architecture-note">
          Conceptual overview of technologies used in production work; it is not a customer-specific
          network diagram or a claim that every component is deployed in one identical stack.
        </p>
      </div>

      <div className="arch-card delivery-examples">
        <h3 className="arch-subtitle">Observability &amp; incident investigation</h3>
        <div className="delivery-example-grid">
          <article className="delivery-example">
            <h4>Monitoring and alerting workflow</h4>
            <div className="delivery-tool-list">
              {["CloudWatch metrics", "CloudWatch alarms", "SNS notifications", "Lambda automation"].map((tool, index, items) => (
                <span className="delivery-tool" key={tool}>
                  {tool}{index < items.length - 1 && <span aria-hidden="true"> → </span>}
                </span>
              ))}
            </div>
            <p>Review metric trends and alarm state, route notifications, and use automation where configured. This is a conceptual workflow across the monitoring capabilities used; it does not imply every step is connected in one customer environment.</p>
          </article>
          <article className="delivery-example">
            <h4>Cross-layer troubleshooting sequence</h4>
            <div className="delivery-tool-list">
              {["ALB health & HTTP 5xx", "EC2 capacity & host health", "Security & network path", "Application service", "RDS connectivity"].map((tool, index, items) => (
                <span className="delivery-tool" key={tool}>
                  {tool}{index < items.length - 1 && <span aria-hidden="true"> → </span>}
                </span>
              ))}
            </div>
            <p>Correlate load-balancer signals, compute health, network and security boundaries, application-service status, and database connectivity before narrowing the fault domain.</p>
          </article>
        </div>
        <p className="architecture-note">
          Diagnostic sequence is an operational troubleshooting framework, not a claim about a specific incident or a documented recovery outcome.
        </p>
      </div>

      <div className="arch-card delivery-examples">
        <h3 className="arch-subtitle">CI/CD experience — separate project workflows</h3>
        <div className="delivery-example-grid">
          {deliveryExamples.map((flow) => (
            <article className="delivery-example" key={flow.title}>
              <h4>{flow.title}</h4>
              <div className="delivery-tool-list">
                {flow.tools.map((tool, index) => (
                  <span className="delivery-tool" key={tool}>
                    {tool}{index < flow.tools.length - 1 && <span aria-hidden="true"> → </span>}
                  </span>
                ))}
              </div>
              <p>{flow.detail}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="arch-card delivery-examples">
        <h3 className="arch-subtitle">This portfolio — live delivery &amp; AWS hosting</h3>
        <figure className="arch-figure">
          <img
            src="/diagrams/portfolio-delivery-architecture.svg"
            alt="Architecture diagram showing GitHub main triggering SHA-pinned GitHub Actions with OIDC to deploy to a private Amazon S3 bucket behind CloudFront OAC, Cloudflare edge with 301 www redirect, Terraform Cloud state, and a CloudWatch 5xx alarm."
            width="960"
            height="360"
            loading="lazy"
            decoding="async"
          />
          <figcaption>
            Implemented production architecture for jenidevops.in. Static assets are deployed via
            short-lived OIDC credentials to a private S3 bucket served exclusively through CloudFront
            Origin Access Control with security response headers and HTTP/3 via Cloudflare.
          </figcaption>
        </figure>
      </div>

      <div className="architecture-boundary">
        <strong>Production vs. hands-on learning:</strong> Docker and Kubernetes are part of my
        hands-on learning and project experience. They are not presented here as the runtime
        platform for my current production workloads.
      </div>
    </div>
  </section>
);

export default Architecture;
