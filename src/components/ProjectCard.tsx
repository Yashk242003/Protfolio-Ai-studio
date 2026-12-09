import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { ProjectData } from '../types/portfolio';
import { MediaImage } from './MediaImage';

interface ProjectCardProps {
  project: ProjectData;
  featuredWide?: boolean;
  index?: number;
}

export function ProjectCard({ project, featuredWide = false, index = 0 }: ProjectCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
      className={`group flex flex-col border border-[#151515]/10 bg-white transition-colors duration-200 hover:border-[#151515]/35 ${
        featuredWide ? 'md:col-span-2' : ''
      }`}
    >
      <Link
        to={`/projects/${project.slug}`}
        className="block overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151515]"
      >
        <MediaImage
          src={project.coverImageUrl}
          alt={project.title}
          fallbackLabel={project.title}
          containerClassName={featuredWide ? 'aspect-[16/9]' : 'aspect-[4/3]'}
          className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-6 md:p-7">
        <div>
          <div className="flex items-center justify-between gap-4 text-xs text-[#555552]">
            <div className="flex items-center gap-2 truncate">
              <span className="truncate font-medium">{project.categoryName || 'Design'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
            </div>
            {project.clientName && (
              <span className="hidden sm:inline truncate text-[#555552]/80">
                {project.clientName}
              </span>
            )}
          </div>

          <Link to={`/projects/${project.slug}`} className="mt-3 block">
            <h3 className="font-display text-2xl font-bold tracking-tight text-[#151515] transition-colors group-hover:text-[#151515]">
              {project.title}
            </h3>
          </Link>

          <p className="mt-3 text-sm leading-relaxed text-[#555552] line-clamp-2">
            {project.shortDescription}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#151515]/8 pt-5">
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#151515] transition-colors"
          >
            <span className="relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#151515] after:transition-all after:duration-200 group-hover:after:w-full">
              View Project
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-[#F7F7F5] text-[#151515] transition-colors duration-200 group-hover:bg-[#D5FF3F]">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
