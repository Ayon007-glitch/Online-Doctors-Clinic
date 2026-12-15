import Hero from "../components/home/Hero";
import Statistics from "../components/home/Statistics";
import WhyChooseUs from "../components/home/WhyChooseUs";
import HowItWorks from "../components/home/HowItWorks";
import UserPortal from "../components/home/UserPortal";

function Home() {

    return (

        <>

            <Hero />
            <UserPortal/>
            <Statistics/>
            <WhyChooseUs/>
            <HowItWorks/>

        </>

    );

}

export default Home;