import { useState } from "react";
import Accordion from "../common/Accordion";
import { ArrowRight } from "lucide-react";

const LEGAL_COMPLIANCE_DATA = [
  {
    title: "Terms of use",
    content:
      "Lorem ipsum dolor sit amet consectetur, adipisicing elit. Consequatur dicta sed quis expedita odio architecto ab error iure, quo a ducimus voluptate aut dolores beatae quibusdam sunt perferendis velit accusamus!",
  },
  {
    title: "Privacy policy",
    content:
      "Lorem ipsum dolor sit amet consectetur, adipisicing elit. Consequatur dicta sed quis expedita odio architecto ab error iure, quo a ducimus voluptate aut dolores beatae quibusdam sunt perferendis velit accusamus!",
  },
];

const LegalAndCompliance = () => {
  const [accordionOpen, setAccordionOpen] = useState<number>(-1);
  return (
    <div className="flex flex-col w-full md:mt-0 px-4 sm:px-0">
      <span className="mt-4 sm:mt-14 lg:mt-1 text-[#373A45] afacad-subheading1 font-[500] text-[18px]">
        Legal & compliance
      </span>
      <div className="w-full h-[1px] bg-[#E5E6EA] mt-3 mb-4 md:mt-3 md:mb-4 lg:my-8" />
      <div className="flex flex-col gap-y-3">
        {LEGAL_COMPLIANCE_DATA.map((item, index) => (
          <Accordion
            key={index}
            open={accordionOpen === index}
            SetOpen={() =>
              setAccordionOpen((prev) => (prev === index ? -1 : index))
            }
            chevronIcon={<ArrowRight size={18} className="sm:w-6 sm:h-6" />}
            title={item.title}
            className="w-full bg-[#F6F8FB] rounded-[12px] p-4 sm:p-3"
            titleClassName="text-[#373A45] font-[500] text-[15px] sm:text-[16px] capitalize"
          >
            <div className="flex flex-col gap-y-3 sm:gap-y-2 mt-2 sm:mt-0">
              <span className="text-[#373A45] font-[400] text-[14px] leading-relaxed sm:leading-normal">
                {item.content}
              </span>
              <span className="text-[#0072F5] font-[500] text-[14px] cursor-pointer hover:underline inline-block">
                Read more
              </span>
            </div>
          </Accordion>
        ))}
      </div>
    </div>
  );
};

export default LegalAndCompliance;