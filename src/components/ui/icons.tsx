import ArrowUpRightArtwork from 'mage-icons-react/stroke/ArrowUpRightIcon.js';
import ArrowLeftArtwork from 'mage-icons-react/stroke/ArrowLeftIcon.js';
import ArrowRightArtwork from 'mage-icons-react/stroke/ArrowRightIcon.js';
import ArrowDownArtwork from 'mage-icons-react/stroke/ArrowDownIcon.js';
import ArrowUpArtwork from 'mage-icons-react/stroke/ArrowUpIcon.js';
import XArtwork from 'mage-icons-react/stroke/MultiplyIcon.js';
import GlobeArtwork from 'mage-icons-react/stroke/GlobeIcon.js';
import MailArtwork from 'mage-icons-react/stroke/EmailIcon.js';
import MenuArtwork from 'mage-icons-react/stroke/DashMenuIcon.js';
import ChevronDownArtwork from 'mage-icons-react/stroke/ChevronDownIcon.js';
import UploadArtwork from 'mage-icons-react/stroke/UploadIcon.js';
import LoaderCircleArtwork from 'mage-icons-react/stroke/ReloadIcon.js';
import RotateCcwArtwork from 'mage-icons-react/stroke/RefreshReverseIcon.js';
import AlertCircleArtwork from 'mage-icons-react/stroke/ExclamationCircleIcon.js';
import CheckArtwork from 'mage-icons-react/stroke/CheckIcon.js';
import CopyArtwork from 'mage-icons-react/stroke/CopyIcon.js';
import ImagePlusArtwork from 'mage-icons-react/stroke/ImagePlusIcon.js';
import LogOutArtwork from 'mage-icons-react/stroke/LogoutIcon.js';
import PlusArtwork from 'mage-icons-react/stroke/PlusIcon.js';
import SaveArtwork from 'mage-icons-react/stroke/SaveFloppyIcon.js';
import SearchArtwork from 'mage-icons-react/stroke/SearchIcon.js';
import Trash2Artwork from 'mage-icons-react/stroke/Trash2Icon.js';
import Undo2Artwork from 'mage-icons-react/stroke/RefreshReverseIcon.js';
import { Children, cloneElement, createElement, isValidElement } from 'react';
import type { ReactElement, SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };
type Artwork = (props: { className?: string }) => ReactElement<SVGProps<SVGSVGElement>>;

// Mage's stateless components currently expose only className and use SVG attribute
// spellings. Adapt their original artwork to React props and the site's size API.
function normalize(element: ReactElement<SVGProps<SVGSVGElement>>): ReactElement<SVGProps<SVGSVGElement>> {
  const props: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(element.props)) {
    if (key !== 'children') props[key.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())] = value;
  }
  return createElement(element.type, { ...props, key: element.key }, Children.map(element.props.children, child => isValidElement<SVGProps<SVGSVGElement>>(child) ? normalize(child) : child));
}
function withMageIcon(artwork: Artwork) {
  return function MageIcon({ size = 24, ...props }: IconProps) {
    const svg = normalize(artwork({ className: props.className }));
    return cloneElement(svg, { width: size, height: size, 'aria-hidden': true, focusable: false, ...props });
  };
}

export const ArrowUpRight = withMageIcon(ArrowUpRightArtwork);
export const ArrowLeft = withMageIcon(ArrowLeftArtwork);
export const ArrowRight = withMageIcon(ArrowRightArtwork);
export const ArrowDown = withMageIcon(ArrowDownArtwork);
export const ArrowUp = withMageIcon(ArrowUpArtwork);
export const X = withMageIcon(XArtwork);
export const Globe = withMageIcon(GlobeArtwork);
export const Mail = withMageIcon(MailArtwork);
export const Menu = withMageIcon(MenuArtwork);
export const ChevronDown = withMageIcon(ChevronDownArtwork);
export const Upload = withMageIcon(UploadArtwork);
export const LoaderCircle = withMageIcon(LoaderCircleArtwork);
export const RotateCcw = withMageIcon(RotateCcwArtwork);
export const AlertCircle = withMageIcon(AlertCircleArtwork);
export const Check = withMageIcon(CheckArtwork);
export const Copy = withMageIcon(CopyArtwork);
export const ImagePlus = withMageIcon(ImagePlusArtwork);
export const LogOut = withMageIcon(LogOutArtwork);
export const Plus = withMageIcon(PlusArtwork);
export const Save = withMageIcon(SaveArtwork);
export const Search = withMageIcon(SearchArtwork);
export const Trash2 = withMageIcon(Trash2Artwork);
export const Undo2 = withMageIcon(Undo2Artwork);
