'use client';

export default function SplineHero() {
    return (
        <div className="w-full h-[400px] md:h-[500px] bg-[#FDFBF7] rounded-[2rem] overflow-hidden shadow-sm border border-[#E0DCC8] relative">
            <iframe
                src='https://my.spline.design/draganddropbookpencilschoolcopy-9g5XY5L0X3KqKf0szEyfPkf9/'
                frameBorder='0'
                width='100%'
                height='100%'
                className="w-full h-full"
                title="3D Book Daily Scene"
            />
            {/* Overlay to prevent interactions if needed, or just let it be interactive */}
        </div>
    );
}
