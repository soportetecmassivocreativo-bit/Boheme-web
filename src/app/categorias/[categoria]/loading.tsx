import Navbar from '@/components/ui/Navbar';

export default function CategoriaLoading() {
    return (
        <main className="min-h-screen flex flex-col bg-white pt-16 sm:pt-20">
            <Navbar />

            {/* Banner skeleton */}
            <div className="bg-[#FFF9F5] border-b border-[#FFC99C]/40 py-8 sm:py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 animate-pulse">
                    <div className="h-5 w-40 rounded-full bg-[#FFC99C]/50" />
                    <div className="h-10 w-64 sm:w-80 rounded-2xl bg-[#5F2142]/15" />
                    <div className="h-4 w-full max-w-xl rounded-full bg-[#5F2142]/10" />
                </div>
            </div>

            {/* Product grid skeleton */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 w-full flex-1">
                <div className="h-12 w-full max-w-2xl mx-auto rounded-full bg-[#FFF9F5] border border-[#FFC99C]/50 mb-8 animate-pulse" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 lg:gap-8">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div
                            key={i}
                            className="bg-white rounded-3xl border border-[#FFC99C]/40 p-3 space-y-3 animate-pulse"
                        >
                            <div className="aspect-square rounded-2xl bg-[#FFF4EB]" />
                            <div className="px-2 space-y-2 pb-2">
                                <div className="h-5 w-3/4 rounded-lg bg-[#5F2142]/15" />
                                <div className="h-3.5 w-full rounded-lg bg-gray-100" />
                                <div className="h-9 w-full rounded-full bg-[#FFC99C]/40 mt-3" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}
