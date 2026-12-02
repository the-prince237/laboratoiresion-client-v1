import { LucideProps } from "lucide-react";
import { IconType } from "react-icons";
import type { PublicBlogSection } from "@/lib/content/types";

export type ServiceCardProps = {
  title: string;
  Icon?:
    | IconType
    | React.ForwardRefExoticComponent<
        Omit<LucideProps, 'ref'> & React.RefAttributes<SVGSVGElement>
      >;
  image: string;
  gradient?: string;
  link: string;
  description: string;
};

/**
 * Une section de blog telle que la reçoivent les composants d'affichage :
 * déjà résolue dans la langue courante, avec son icône sous forme de nom
 * (voir `@/lib/icons/registry`) pour rester sérialisable.
 */
export type BlogSectionProps = PublicBlogSection;
