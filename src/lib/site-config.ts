export interface SiteConfig {
  email: string;
  phone: string;
  phoneDisplay: string;
  phoneHref: string;
  address: string;
  social: {
    facebook: string;
    linkedin: string;
    github: string;
    x: string;
    instagram: string;
  };
}

export const siteConfig: SiteConfig = {
  email: "zahidulislam.cell@gmail.com",
  phone: "01626104564",
  phoneDisplay: "+880 1626-104564",
  phoneHref: "tel:+8801626104564",
  address: "Dhaka, Bangladesh",
  social: {
    facebook: "https://www.facebook.com/zahidul.islam.cell",
    linkedin: "https://www.linkedin.com/in/md-zahidulislam420/",
    github: "https://github.com/zahidulislam420",
    x: "https://x.com/ZahidulIsl19509",
    instagram: "https://www.instagram.com/ratul.hasan420",
  },
};
