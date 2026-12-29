import { BMAC_SECTIONS_HTML } from '../data/bmacSectionsHtml'
import '../styles/bmac-sections.css'

export function BmacClonedSections() {
  return (
    <div
      id="bmac-cloned-sections"
      class="bmac-clone-root relative z-20 w-full"
      innerHTML={BMAC_SECTIONS_HTML}
    />
  )
}
