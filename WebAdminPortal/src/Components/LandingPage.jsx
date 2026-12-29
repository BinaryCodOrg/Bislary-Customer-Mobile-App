import { Layout, Typography } from "antd";
import { useEffect, useState } from "react";
import "./LandingPage.css";

const { Header, Content, Footer } = Layout;
const { Title, Paragraph } = Typography;

const NAV_LINKS = [
  { key: "home", href: "#home", label: "Home" },
  { key: "about", href: "#about", label: "About" },
  { key: "projects", href: "#projects", label: "Projects" },
  { key: "contact", href: "#contact", label: "Contact" },
];

const navigationItems = NAV_LINKS.map(({ key, href, label }) => ({
  key,
  label: (
    <a className="landing-menu-link" href={href}>
      {label}
    </a>
  ),
}));

const LandingPage = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const closeOnDesktop = () => {
      if (window.innerWidth > 960) setMenuOpen(false);
    };
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("resize", closeOnDesktop);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", closeOnDesktop);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <Layout className="landing-layout">
      <Header
        className={`landing-topbar${menuOpen ? " is-menu-open" : ""}${scrolled ? " is-scrolled" : ""}`}
      ></Header>

      <Content className="landing-content">
        <main className="landing-container"></main>
      </Content>

      <Footer className="landing-footer">
        <div className="landing-footer-inner">
          <span>Have a project in mind?</span>
          <a href="mailto:hello@usamafaheem.dev">Let&apos;s talk</a>
          <span>All copyrights are reserved by</span>
          <span className="landing-copyright">
            © {new Date().getFullYear()} Usama Faheem Ahmed
          </span>
        </div>
      </Footer>
    </Layout>
  );
};

export default LandingPage;
