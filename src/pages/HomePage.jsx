import { useDynamicTitle } from '../components/common/DynamicTitle';
import { BannerSection } from '../components/home/BannerSection';
import { FeaturedSection } from '../components/home/FeaturedSection';
import { ContactUsSection } from '../components/home/ContactUsSection';

export function HomePage() {
  useDynamicTitle('Home');

  return (
    <div>
      <BannerSection />
      <FeaturedSection />
      <ContactUsSection />
    </div>
  );
}
