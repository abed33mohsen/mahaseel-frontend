import Header from "@/components/site/header/Header";
import Hero from "@/features/landing/hero/Hero";
import Models from "@/features/landing/models/BusinessModels";
import Flow from "@/features/landing/flow/HowItWorks";
import Merchants from "@/features/landing/merchants/Merchants";
import Cta from "@/features/landing/cta/CallToAction";
import Footer from "@/components/site/footer/Footer";
export default function Home() {
    return (<>
      <Header />
      <main id="main">
          <Hero />
          <Models />
          <Flow />
          <Merchants />
          <Cta />
      </main>
      <Footer />
    </>);
}
