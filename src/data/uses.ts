import { siAdidas, siApple, siDell, siHonda, siKia, siNike, siPuma } from "simple-icons";

/** one thing in use: its name, an optional line, what kind of thing it is (the row's state), and its disc:
 *  a brand mark (an SVG path), an app's own icon (a public image), or a Lucide icon name */
export interface UsesItem {
  name: string;
  line?: string;
  kind: string;
  brand?: string;
  image?: string;
  icon?: string;
  href?: string;
  /** not owned yet: the row waits in the ghost */
  someday?: boolean;
  /** a wordmark, wider than tall: drawn larger so it reads at disc size */
  wide?: boolean;
}

export interface UsesGroup {
  id: string;
  icon: string;
  title: string;
  ghost: string;
  items: UsesItem[];
}

export const usesGroups: UsesGroup[] = [
  {
    id: "desk",
    icon: "monitor",
    title: "The desk.",
    ghost: "One laptop, two screens, and a desk that stands up with me.",
    items: [
      { name: 'MacBook Pro 14"', line: "M4 Pro, 24 GB.", kind: "Machine", brand: siApple.path },
      { name: "Rex", line: "By Superlogical.", kind: "Terminal", image: "/uses/rex.png", href: "https://www.superlogical.com/rex" },
      { name: "Dell U2723QE", line: "27-inch, 4K.", kind: "Monitor", brand: siDell.path },
      { name: "Dell U2424HD", line: "24-inch, Full HD.", kind: "Monitor", brand: siDell.path },
      { name: "Logitech MX Keys Mini", line: "Compact, no number pad.", kind: "Keyboard", icon: "keyboard" },
      { name: "Logitech MX Master 3S", line: "Quiet clicks.", kind: "Mouse", icon: "mouse" },
      { name: "The Sleep Company Aeroplus", line: "Motorized, sit or stand.", kind: "Desk", icon: "move-vertical" },
      { name: "Drogo Emperor", kind: "Chair", icon: "armchair" },
      { name: "Ray-Ban frames, Zeiss lenses", line: "For the screens.", kind: "Glasses", icon: "glasses" },
    ],
  },
  {
    id: "carry",
    icon: "backpack",
    title: "On me.",
    ghost: "What leaves the house with me, from the phone to the pen.",
    items: [
      { name: "iPhone 17", kind: "Phone", brand: siApple.path },
      { name: "Apple Watch Series 10", kind: "Watch", brand: siApple.path },
      { name: "Apple EarPods", line: "Preferred.", kind: "Earbuds", brand: siApple.path },
      { name: "AirPods Pro", kind: "Earbuds", brand: siApple.path },
      { name: "iPad, 11th generation", line: "Wi-Fi + Cellular.", kind: "Tablet", brand: siApple.path },
      { name: "Skybags", kind: "Bag", icon: "backpack" },
      { name: "Reynolds Trimax", kind: "Pen", icon: "pen-line" },
      { name: "Classmate", kind: "Notebook", icon: "notebook" },
      { name: "A camera", line: "Not yet. It is on the bucket list.", kind: "Someday", icon: "camera", someday: true },
    ],
  },
  {
    id: "feet",
    icon: "footprints",
    title: "On foot.",
    ghost: "Six pairs, one for every part of the day, from the gym to the couch.",
    items: [
      { name: "Nike Free Metcon", line: "Men's training.", kind: "Gym", brand: siNike.path, wide: true },
      { name: "Nike Revolution 8", kind: "Running", brand: siNike.path, wide: true },
      { name: "Puma Softride Frequence Street", kind: "Daily", brand: siPuma.path },
      { name: "Adidas Cloudfoam Cuxxion Rapidfit", kind: "Daily", brand: siAdidas.path, wide: true },
      { name: "Nike Air Max 95", kind: "Going out", brand: siNike.path, wide: true },
      { name: "Adidas Cloudwalk Lounger", kind: "Lounging", brand: siAdidas.path, wide: true },
    ],
  },
  {
    id: "home",
    icon: "house",
    title: "At home.",
    ghost: "Some things never needed an upgrade.",
    items: [
      { name: "Paper books", line: "Forever.", kind: "Reading", icon: "book-open", href: "/library/?view=books" },
      { name: "The floor", line: "Old school.", kind: "Sleep", icon: "bed" },
    ],
  },
  {
    id: "road",
    icon: "route",
    title: "On the road.",
    ghost: "A car in Glacier White with three dashcams, a motorcycle, and the helmet that rides with it.",
    items: [
      { name: "Kia Sonet", line: "Glacier White.", kind: "Car", brand: siKia.path, wide: true },
      { name: "Viofo 2K dashcams", line: "Three of them: front, rear and inside.", kind: "Dashcam", icon: "cctv" },
      { name: "Honda CB350 DLX Pro", line: "Matte Axis Gray Metallic.", kind: "Motorcycle", brand: siHonda.path },
      { name: "Steelbird Air", kind: "Helmet", icon: "hard-hat" },
    ],
  },
];
