import { BookMarked, ExternalLink, GraduationCap } from 'lucide-react';

interface ReadingLink {
  title: string;
  source: string;
  description: string;
  url: string;
}

const SUGGESTED_READINGS: ReadingLink[] = [
  {
    title: 'Forensic Science — e-PG Pathshala (NDLI)',
    source: 'ndl.gov.in',
    description:
      'National Digital Library of India index covering forensic biology, serology, psychiatric disorders, and core modules.',
    url: 'https://www.ndl.gov.in/he_document/inflibnet_epgp/inflibnet_epgp/IN__I_e_P_P__1_F_S__16151_16152#:~:text=Table_title%3A%20Forensic%20Science%20Table_content%3A%20%7C%20Content%20Provider,Forensic%20Biology%20and%20Serology%2C%20Psychiatric%20Disorders%2C%20etc',
  },
  {
    title: 'e-PG Pathshala Portal',
    source: 'epgp.inflibnet.ac.in',
    description:
      'INFLIBNET postgraduate curriculum gateway with structured e-texts, self-learning modules, and assessments.',
    url: 'https://epgp.inflibnet.ac.in/',
  },
  {
    title: 'The Fingerprint Sourcebook (NIJ)',
    source: 'nij.ojp.gov',
    description:
      'Definitive open reference covering friction ridge science, latent print development, and fingerprint law.',
    url: 'https://nij.ojp.gov/library/publications/fingerprint-sourcebook#:~:text=Chapter%207%3A%20Latent%20Print%20Development%20(NCJ%20225327),13%3A%20Fingerprints%20and%20the%20Law%20(NCJ%20225333)%3B',
  },
  {
    title: 'Free Online Forensic Science Books',
    source: 'forensicfield.blog',
    description:
      'Curated directory of freely accessible textbooks and study guides across forensic disciplines.',
    url: 'https://forensicfield.blog/forensic-science-books-available-online-for-free/',
  },
  {
    title: 'Forensic Science Public Desk India — E-Library',
    source: 'wordpress.com',
    description:
      'Indian forensic reading room collecting open references, manuals, and case-study literature.',
    url: 'https://forensicsciencepublicdeskindia.wordpress.com/e-library/',
  },
  {
    title: 'eGyanKosh — Digital Repository',
    source: 'egyankosh.ac.in',
    description:
      'IGNOU national open repository hosting downloadable academic units and foundational course materials.',
    url: 'https://egyankosh.ac.in/handle/123456789/17602',
  },
];

const BACHELORS_READINGS: ReadingLink[] = [
  {
    title: 'Chemistry Bookshelves',
    source: 'chem.libretexts.org',
    description:
      'Open-access analytical, organic, inorganic, and physical chemistry textbooks for undergraduate foundations.',
    url: 'https://chem.libretexts.org/Bookshelves',
  },
  {
    title: 'Biology Bookshelves',
    source: 'bio.libretexts.org',
    description:
      'Comprehensive molecular biology, genetics, cell biology, anatomy, and biochemistry books.',
    url: 'https://bio.libretexts.org/Bookshelves',
  },
  {
    title: 'OpenStax Science Library',
    source: 'openstax.org',
    description:
      'Peer-reviewed free university textbooks spanning biology, chemistry, physics, and microbiology.',
    url: 'https://openstax.org/subjects/science',
  },
  {
    title: 'OpenStax Mathematics Library',
    source: 'openstax.org',
    description:
      'Free undergraduate texts in statistics, probability, algebra, and calculus essential for forensic analysis.',
    url: 'https://openstax.org/subjects/math',
  },
  {
    title: 'Physics Bookshelves',
    source: 'phys.libretexts.org',
    description:
      'Mechanics, optics, waves, and modern physics references backing ballistics, bloodstain, and glass analysis.',
    url: 'https://phys.libretexts.org/Bookshelves',
  },
];

function ReadingColumn({
  id,
  title,
  subtitle,
  icon,
  links,
}: {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  links: ReadingLink[];
}) {
  return (
    <section className="readings-card" aria-labelledby={id}>
      <div className="readings-head">
        <span className="readings-icon" aria-hidden="true">
          {icon}
        </span>
        <div>
          <h2 id={id} className="readings-title">
            {title}
          </h2>
          <p className="readings-subtitle">{subtitle}</p>
        </div>
      </div>

      <ul className="readings-list">
        {links.map((link) => (
          <li key={link.url}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="reading-link-row"
            >
              <div className="reading-link-main">
                <span className="reading-link-title">{link.title}</span>
                <span className="reading-link-desc">{link.description}</span>
              </div>
              <div className="reading-link-meta">
                <span className="reading-source">{link.source}</span>
                <ExternalLink size={13} aria-hidden="true" />
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SuggestedReadings() {
  return (
    <div className="readings-grid" aria-label="Suggested reading resources">
      <ReadingColumn
        id="suggested-readings-heading"
        title="Suggested Readings"
        subtitle="Open forensic repositories, sourcebooks & e-libraries"
        icon={<BookMarked size={18} />}
        links={SUGGESTED_READINGS}
      />
      <ReadingColumn
        id="bachelors-readings-heading"
        title="Suggested Readings for Bachelors"
        subtitle="Core chemistry, biology, physics & mathematics textbooks"
        icon={<GraduationCap size={18} />}
        links={BACHELORS_READINGS}
      />
    </div>
  );
}
