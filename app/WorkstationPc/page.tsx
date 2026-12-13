import type { Metadata } from "next";
import PrebuiltListing from "@/components/component/test/prebuilt-listing";

export const metadata: Metadata = {
    title: "Workstations | Rakitinlah.id",
    description: "Ready-to-ship workstations for rendering, 3D, AI and office work, assembled in Gading Serpong.",
};

export default function Page() {
    return (
        <PrebuiltListing
            title="Workstations"
            intro="Built for rendering, 3D, AI models and long workdays. Assembled and tested before they ship."
            endpoint="/api/prebuilt/workstation"
        />
    );
}
