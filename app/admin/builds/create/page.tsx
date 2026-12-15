import PcBuilder from "@/components/component/test/pcBuilder";
import { PageHeader } from "@/components/admin/ui";

// The website's own builder, so a build made here is saved exactly like a customer's order
export default function Page() {
    return (
        <>
            <PageHeader title="New build" description="Put a build together for a customer. Sending it saves it to Orders, like an order from the website." />
            <section id="pcBuilder" className="dark overflow-hidden rounded-xl bg-rakitin-bg text-white">
                <PcBuilder />
            </section>
        </>
    );
}
