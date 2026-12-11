import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { H1, H2, InlineCode, Lead, Paragraph } from "@/components/typography";
import { createRuler } from "@/ruler/mount";
import styles from "./index.module.css";

export const Route = createFileRoute("/")({ component: Playground });

/**
 * The playground: the ruler on an ordinary page, for working on it with hot reload. Alt+R toggles it
 * here as the extension's shortcut does on a site. Below, a card and a heading that look level but
 * are 3px apart, to try it on.
 */
function Playground() {
  useEffect(() => {
    const ruler = createRuler();
    const key = (e: KeyboardEvent) => {
      if (e.altKey && e.code === "KeyR") {
        e.preventDefault();
        ruler.toggle();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  return (
    <main className={styles.page}>
      <H1>page-ruler</H1>
      <Lead>
        Press <InlineCode>Alt+R</InlineCode> for the ruler. <InlineCode>D</InlineCode> cycles its
        lines, <InlineCode>H</InlineCode> and <InlineCode>V</InlineCode> pin one at the cursor,{" "}
        <InlineCode>Z</InlineCode> takes the last away, <InlineCode>C</InlineCode> clears them,{" "}
        <InlineCode>Esc</InlineCode> turns it off.
      </Lead>
      <div className={styles.pair}>
        <div className={styles.feed}>
          <H2 className={styles.heading}>A heading</H2>
          <Paragraph>Its capitals and the card's top look level. Are they?</Paragraph>
        </div>
        <div className={styles.card}>
          <Paragraph>A card, 3px lower than it should be.</Paragraph>
        </div>
      </div>
    </main>
  );
}
