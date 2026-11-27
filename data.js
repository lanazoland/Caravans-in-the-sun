window.CITS_DATA = {
  settings: {
    brandName: "Caravans in the Sun™",
    tagline: "Be at home anywhere",
    freephone: "0800 644 4546",
    internationalPhone: "+44 1782 908070",
    mobilePhone: "07939 123345",
    email: "sales@caravansinthesun.com",
    showgroundHours: "Open 7 days a week: 9:30am – 5:30pm",
    eurPerGbp: 1.18,
    gbpPerEur: 0.85,
    rateNote: "Indicative conversion rate (1 GBP ≈ 1.18 EUR / 1 EUR ≈ 0.85 GBP). Final park & home quotes are confirmed at booking."
  },

  groundRents: [
    {
      plotSize: "16m × 8m Mobile Home Plot",
      monthlyEur: 291.00,
      annualEur: 3495.00,
      billingNote: "Indicative park ground rent; payable monthly or annually to park"
    },
    {
      plotSize: "16m × 16m Mobile Home Plot",
      monthlyEur: 417.00,
      annualEur: 4995.00,
      billingNote: "Indicative park ground rent; generous plot footprint"
    },
    {
      plotSize: "16m × 16m Villa Plot",
      monthlyEur: 545.00,
      annualEur: 6545.00,
      billingNote: "Indicative park ground rent for villa / bungalow plots"
    },
    {
      plotSize: "16m × 21m Villa Plot",
      monthlyEur: 560.00,
      annualEur: 6725.40,
      billingNote: "Indicative park ground rent for larger villa plots"
    }
  ],

  oneOffWaterMeterEur: 206.91,

  parks: [
    {
      id: "saydo-manhattan",
      name: "Saydo Manhattan",
      country: "Spain",
      region: "Mollina, Antequera (Andalusia)",
      setting: "Inland",
      license: "12-Month Residential",
      subletting: "No commercial subletting (friends & family welcome)",
      startingMonthlyEur: 291,
      featured: true,
      summary: "Open 12 months of the year in Mollina near Antequera (~50–55 mins from Málaga Airport, ~15 mins to golf, ~65 mins to the coast). Features tree-lined plots, shuttle access to Saydo Park facilities, and pets welcome with park permission.",
      essentials: [
        "Airport: ~50–55 mins drive to Málaga Airport",
        "Coast & Golf: ~65 mins to nearest beach; ~15 mins to golf",
        "Daily Life: Weekly local markets, rail links in Antequera; car recommended"
      ],
      photos: [
        {
          src: "./images/Saydo-Manhattan-Pool-1-150x150.jpg",
          alt: "Swimming pool and leisure area at Saydo Manhattan in Mollina",
          caption: "Pool & leisure atmosphere around Saydo Manhattan"
        },
        {
          src: "./images/Manhattan-pool-150x150.jpg",
          alt: "Poolside view at Saydo Manhattan",
          caption: "Sunlit poolside relaxation in Andalusia"
        }
      ]
    },
    {
      id: "saydo-park",
      name: "Saydo Park",
      country: "Spain",
      region: "Mollina, Antequera (Andalusia)",
      setting: "Resort",
      license: "12-Month Residential",
      subletting: "No commercial subletting (friends & family welcome)",
      startingMonthlyEur: 291,
      featured: true,
      summary: "Established residential park in Mollina with pool facilities, bowls green, restaurant & lounge bar, and a welcoming year-round community.",
      essentials: [
        "Airport: ~50–55 mins drive to Málaga Airport",
        "On-Site: Pool, bowls green, bar/restaurant & community events",
        "Pets: Welcome with prior written park management permission"
      ],
      photos: [
        {
          src: "./images/antequera-saydo-park-14.jpg",
          alt: "Saydo Park grounds in Antequera and Mollina",
          caption: "Landscaped avenues and relaxed Andalusian setting"
        },
        {
          src: "./images/Saydo-Park-2024-118-scaled.jpg",
          alt: "Saydo Park view in Mollina",
          caption: "Year-round residential living in southern Spain"
        }
      ]
    },
    {
      id: "benidorm",
      name: "Benidorm Costa Blanca",
      country: "Spain",
      region: "Benidorm, Alicante",
      setting: "Coastal",
      license: "12-Month Residential",
      subletting: "Check specific park terms",
      startingMonthlyEur: 560,
      featured: true,
      summary: "Mediterranean coastal living near Alicante Airport (~45 mins drive), with beaches, promenades, dining, and leisure nearby.",
      essentials: [
        "Airport: ~45 mins drive to Alicante Airport",
        "Lifestyle: Coastal beaches, cafes, shopping & year-round sun",
        "Viewing Trips: Appointment required; up to £150 refund on qualifying new homes"
      ],
      photos: [
        {
          src: "./images/benidorm-4-scaled.jpg",
          alt: "Coastal view in Benidorm on the Costa Blanca",
          caption: "Mediterranean sunshine and coastal energy"
        },
        {
          src: "./images/Benidorm-Hi-Res-10-scaled.jpg",
          alt: "Benidorm resort and coastline scenery",
          caption: "Easy access to beaches, dining, and transport"
        }
      ]
    }
  ],

  homes: [
    {
      id: "willerby-malton-2024",
      name: "Willerby Malton (2024)",
      parkId: "saydo-manhattan",
      type: "Mobile Home",
      year: 2024,
      dimensions: "38' × 12'",
      bedrooms: 2,
      bathrooms: 2,
      license: "12-Month Residential",
      priceGbp: 54995,
      badge: "Residential Ready",
      included: [
        "UK export transport to park",
        "Siting onto chosen plot",
        "Utility connection (water, waste, electric)"
      ],
      optionalExtras: [
        "Sun decking & steps",
        "Air conditioning",
        "Patio / carport upgrades"
      ],
      photos: [
        {
          src: "./images/Saydo-Manhattan-Sited-Home-30-150x150.jpg",
          alt: "Sited home view at Saydo Manhattan",
          caption: "Sited home layout suited for Saydo Manhattan"
        },
        {
          src: "./images/benidorm-4-scaled.jpg",
          alt: "Outdoor sun lifestyle view",
          caption: "Indoor-outdoor living in warmer climates"
        }
      ]
    },
    {
      id: "bespoke-lodge-2027",
      name: "Twin Residential Lodge (2027)",
      parkId: "saydo-manhattan",
      type: "Lodge",
      year: 2027,
      dimensions: "40' × 20'",
      bedrooms: 2,
      bathrooms: 2,
      license: "12-Month Residential",
      priceGbp: 99950,
      badge: "New Lodge",
      included: [
        "UK export transport to park",
        "Siting onto villa/lodge plot",
        "Utility connection"
      ],
      optionalExtras: [
        "Wrap-around decking",
        "Air conditioning",
        "Garden landscaping extras"
      ],
      photos: [
        {
          src: "./images/Saydo-Park-2024-14-scaled.jpg",
          alt: "Residential setting in Mollina",
          caption: "Generous proportions for longer stays"
        },
        {
          src: "./images/Benidorm-Hi-Res-2-scaled.jpg",
          alt: "Sunny European living scene",
          caption: "Bright interiors built for four-season living"
        }
      ]
    }
  ],

  faqs: [
    {
      q: "What is included in the home price vs. extra costs?",
      a: "Quoted home prices cover export transport, siting, and utility hook-up, while items like decking or air conditioning are optional extras. Expect a one-off €206.91 water meter fee at handover, indicative ground rent (for example €291.00/mo or €3,495/yr for 16m × 8m plots, and €417.00/mo or €4,995/yr for 16m × 16m plots), and metered water, electricity, and local gas bottles."
    },
    {
      q: "Can I live on-site all year and sublet my home?",
      a: "Saydo Manhattan and Saydo Park are 12-month residential parks (subject to your personal residency/visa rules). Friends and family can visit, while commercial subletting is not permitted on Saydo Manhattan so the park stays peaceful; homes can be resold through the park/resale process."
    },
    {
      q: "How do viewing trips and UK showground visits work?",
      a: "You can arrange a guided park viewing trip in advance (with up to £150 refunded if you buy a qualifying brand-new home, excluding resale homes), visit the UK showground, or book a video/phone consultation."
    }
  ]
};
