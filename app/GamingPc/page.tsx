import type { Metadata } from "next";
import PrebuiltListing from "@/components/component/test/prebuilt-listing";

export const metadata: Metadata = {
    title: "Gaming PCs | Rakitinlah.id",
    description: "Ready-to-ship gaming PCs, assembled and tested in Gading Serpong.",
};

export default function Page() {
    return (
        <PrebuiltListing
            title="Gaming PCs"
            intro="Assembled, cable-managed and stress-tested. Pick one and take it home today."
            endpoint="/api/prebuilt/gaming"
        />
    );
}
