import type { SchoolTopic } from "./SchoolStoryArt";

type CompanyStory = {
  company: string;
  logo: { src: string; width: number; height: number };
  slides: readonly { theme: "eschool"; topic: SchoolTopic; text: string; lead: string; emphasis?: string }[];
};

export const companyStories: readonly CompanyStory[] = [
  {
    company: "eSchool",
    logo: { src: "/recap/eschool.svg", width: 216, height: 56 },
    slides: [
      {
        theme: "eschool",
        topic: "dashboard",
        lead: "Боловсролын газрын нэгдсэн хяналт удирдлагын системийг",
        text: "Боловсролын газрын нэгдсэн хяналт удирдлагын системийг нэвтрүүлж орон нутгийн хэмжээнд боловсролын нэгдсэн өгөгдөл хяналтын тогтолцоо бүрдүүлсэн",
      },
      {
        theme: "eschool",
        topic: "notebook",
        lead: "Багшийн болон суралцагчийн туслах хиймэл оюуны системийг",
        emphasis: "10 дахин",
        text: "Багшийн болон суралцагчийн туслах хиймэл оюуны системийг үндэсний сургалтын хөтөлбөрт нийцүүлэн боловсруулж, багшийн хичээл бэлтгэх цагийг 10 дахин хөнгөвчилөх боломжийг бүрдүүлсэн",
      },
      {
        theme: "eschool",
        topic: "commute",
        lead: "Нийслэлийн нийтийн тээвэртэй мэдээлэл солилцох хөгжүүлэлтийг",
        text: "Нийслэлийн нийтийн тээвэртэй мэдээлэл солилцох хөгжүүлэлтийг нэвтрүүлж суралцагчийн гэр сургууль хооронд аюулгүй байдлыг хянах боломжтой болсон.",
      },
    ],
  },
];
