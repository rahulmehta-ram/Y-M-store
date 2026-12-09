import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  ModuleRegistrationName,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils"
import {
  createCollectionsWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createShippingOptionsWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateProductsWorkflow,
  updateRegionsWorkflow,
  updateStoresWorkflow,
  upsertVariantPricesWorkflow,
} from "@medusajs/medusa/core-flows"

const PAYMENT_PROVIDERS = ["pp_razorpay_razorpay", "pp_system_default"]
const INDIA_PAYMENT_PROVIDERS = [
  "pp_razorpay_razorpay",
  "pp_razorpay_partial_cod",
  "pp_system_default",
]

const INDIA_COUNTRIES = ["in"]
const INTERNATIONAL_COUNTRIES = ["us", "ca", "ae", "sg", "au"]

type SeedVariantSpec = {
  title: string
  sku: string
  options: Record<string, string>
  inr: number
  usd: number
  eur: number
}

type SeedProductSpec = {
  title: string
  handle: string
  subtitle: string
  description: string
  parentCategoryHandle: "clothing" | "jewellery"
  categoryHandle: string
  collectionHandle: string
  weight: number
  material: string
  metadata: Record<string, unknown>
  options: { title: string; values: string[] }[]
  variants: SeedVariantSpec[]
}

const YM_PRODUCTS: SeedProductSpec[] = [
  {
    title: "Ivory Linen Relaxed Shirt",
    handle: "ym-ivory-linen-shirt",
    subtitle: "Clothing — Belgian Flax Linen",
    description:
      "Breathable relaxed-fit shirt tailored from 100% European flax linen with mother-of-pearl buttons and subtle dropped shoulders.",
    parentCategoryHandle: "clothing",
    categoryHandle: "shirts-tops",
    collectionHandle: "signature-clothing",
    weight: 280,
    material: "100% European Flax Linen",
    metadata: {
      department: "Clothing",
      fabric: "Belgian Linen",
      care: "Gentle cold wash, line dry in shade",
    },
    options: [
      { title: "Size", values: ["S", "M", "L"] },
      { title: "Colour", values: ["Ivory", "Midnight Navy"] },
      { title: "Fabric", values: ["Belgian Linen"] },
    ],
    variants: [
      {
        title: "S / Ivory / Belgian Linen",
        sku: "YM-SHIRT-IVR-S",
        options: { Size: "S", Colour: "Ivory", Fabric: "Belgian Linen" },
        inr: 3490,
        usd: 45,
        eur: 42,
      },
      {
        title: "M / Ivory / Belgian Linen",
        sku: "YM-SHIRT-IVR-M",
        options: { Size: "M", Colour: "Ivory", Fabric: "Belgian Linen" },
        inr: 3490,
        usd: 45,
        eur: 42,
      },
      {
        title: "L / Midnight Navy / Belgian Linen",
        sku: "YM-SHIRT-NVY-L",
        options: { Size: "L", Colour: "Midnight Navy", Fabric: "Belgian Linen" },
        inr: 3690,
        usd: 48,
        eur: 44,
      },
    ],
  },
  {
    title: "Tailored Wool-Blend Pleated Trousers",
    handle: "ym-pleated-wool-trousers",
    subtitle: "Clothing — Merino Wool Twill",
    description:
      "Double-pleated tailored trousers cut with a clean straight drape in lightweight merino wool and silk twill.",
    parentCategoryHandle: "clothing",
    categoryHandle: "tailored-trousers",
    collectionHandle: "signature-clothing",
    weight: 460,
    material: "Merino Wool & Silk Twill",
    metadata: {
      department: "Clothing",
      fabric: "Wool Twill",
      fit: "Relaxed Tailored",
    },
    options: [
      { title: "Size", values: ["28", "30", "32", "34"] },
      { title: "Colour", values: ["Charcoal", "Sandstone"] },
      { title: "Fabric", values: ["Wool Twill"] },
    ],
    variants: [
      {
        title: "30 / Charcoal / Wool Twill",
        sku: "YM-TRSR-CHR-30",
        options: { Size: "30", Colour: "Charcoal", Fabric: "Wool Twill" },
        inr: 5490,
        usd: 70,
        eur: 65,
      },
      {
        title: "32 / Charcoal / Wool Twill",
        sku: "YM-TRSR-CHR-32",
        options: { Size: "32", Colour: "Charcoal", Fabric: "Wool Twill" },
        inr: 5490,
        usd: 70,
        eur: 65,
      },
      {
        title: "32 / Sandstone / Wool Twill",
        sku: "YM-TRSR-SND-32",
        options: { Size: "32", Colour: "Sandstone", Fabric: "Wool Twill" },
        inr: 5490,
        usd: 70,
        eur: 65,
      },
    ],
  },
  {
    title: "Fine-Gauge Merino Crewneck Knit",
    handle: "ym-merino-crewneck-knit",
    subtitle: "Clothing — Extrafine Merino",
    description:
      "Fine-gauge crewneck sweater knitted from 100% extrafine merino wool with ribbed cuffs and clean neckline.",
    parentCategoryHandle: "clothing",
    categoryHandle: "knitwear-outerwear",
    collectionHandle: "seasonal-edit",
    weight: 390,
    material: "100% Extrafine Merino Wool",
    metadata: {
      department: "Clothing",
      fabric: "Merino Knit",
      gauge: "14gg",
    },
    options: [
      { title: "Size", values: ["S", "M", "L"] },
      { title: "Colour", values: ["Slate", "Espresso"] },
      { title: "Fabric", values: ["Merino Knit"] },
    ],
    variants: [
      {
        title: "S / Slate / Merino Knit",
        sku: "YM-KNIT-SLT-S",
        options: { Size: "S", Colour: "Slate", Fabric: "Merino Knit" },
        inr: 4890,
        usd: 62,
        eur: 58,
      },
      {
        title: "M / Slate / Merino Knit",
        sku: "YM-KNIT-SLT-M",
        options: { Size: "M", Colour: "Slate", Fabric: "Merino Knit" },
        inr: 4890,
        usd: 62,
        eur: 58,
      },
      {
        title: "L / Espresso / Merino Knit",
        sku: "YM-KNIT-ESP-L",
        options: { Size: "L", Colour: "Espresso", Fabric: "Merino Knit" },
        inr: 4890,
        usd: 62,
        eur: 58,
      },
    ],
  },
  {
    title: "Structured Cotton Poplin Overshirt",
    handle: "ym-cotton-poplin-overshirt",
    subtitle: "Clothing — Organic Supima Cotton",
    description:
      "Crisp layerable overshirt in tightly woven organic Supima cotton twill with concealed placket and chest patch pockets.",
    parentCategoryHandle: "clothing",
    categoryHandle: "knitwear-outerwear",
    collectionHandle: "signature-clothing",
    weight: 420,
    material: "Organic Supima Cotton Twill",
    metadata: {
      department: "Clothing",
      fabric: "Cotton Twill",
    },
    options: [
      { title: "Size", values: ["S", "M", "L"] },
      { title: "Colour", values: ["Deep Navy", "Stone"] },
      { title: "Fabric", values: ["Cotton Twill"] },
    ],
    variants: [
      {
        title: "M / Deep Navy / Cotton Twill",
        sku: "YM-OVR-NVY-M",
        options: { Size: "M", Colour: "Deep Navy", Fabric: "Cotton Twill" },
        inr: 4290,
        usd: 55,
        eur: 50,
      },
      {
        title: "L / Stone / Cotton Twill",
        sku: "YM-OVR-STN-L",
        options: { Size: "L", Colour: "Stone", Fabric: "Cotton Twill" },
        inr: 4290,
        usd: 55,
        eur: 50,
      },
    ],
  },
  {
    title: "Sculpted Signet Ring",
    handle: "ym-sculpted-signet-ring",
    subtitle: "Jewellery — Solid Sterling & Vermeil",
    description:
      "Hand-finished signet ring with subtle bevelled profile, offered in 18k gold vermeil and hallmarked 925 sterling silver.",
    parentCategoryHandle: "jewellery",
    categoryHandle: "rings",
    collectionHandle: "heirloom-jewellery",
    weight: 9,
    material: "18k Gold Vermeil / 925 Sterling Silver",
    metadata: {
      department: "Jewellery",
      weight_grams: "8.5g",
      stone: "Black Onyx / Plain",
      hallmark: "925 / 2.5 Micron Vermeil",
    },
    options: [
      { title: "Material", values: ["18k Gold Vermeil", "925 Sterling Silver"] },
      { title: "Weight", values: ["8.5g"] },
      { title: "Stone", values: ["Black Onyx", "No Stone"] },
      { title: "Size", values: ["6", "7", "8"] },
    ],
    variants: [
      {
        title: "18k Gold Vermeil / 8.5g / Black Onyx / 7",
        sku: "YM-RNG-SIG-GV-ONX-7",
        options: {
          Material: "18k Gold Vermeil",
          Weight: "8.5g",
          Stone: "Black Onyx",
          Size: "7",
        },
        inr: 8200,
        usd: 105,
        eur: 95,
      },
      {
        title: "925 Sterling Silver / 8.5g / No Stone / 7",
        sku: "YM-RNG-SIG-SS-PLN-7",
        options: {
          Material: "925 Sterling Silver",
          Weight: "8.5g",
          Stone: "No Stone",
          Size: "7",
        },
        inr: 6800,
        usd: 85,
        eur: 78,
      },
      {
        title: "18k Gold Vermeil / 8.5g / Black Onyx / 8",
        sku: "YM-RNG-SIG-GV-ONX-8",
        options: {
          Material: "18k Gold Vermeil",
          Weight: "8.5g",
          Stone: "Black Onyx",
          Size: "8",
        },
        inr: 8200,
        usd: 105,
        eur: 95,
      },
    ],
  },
  {
    title: "Solitaire Pendant Chain",
    handle: "ym-solitaire-pendant-chain",
    subtitle: "Jewellery — Fine Pendant Necklace",
    description:
      "Delicate box-link chain carrying a bezel-set freshwater pearl or lab-grown diamond solitaire crafted for daily layering.",
    parentCategoryHandle: "jewellery",
    categoryHandle: "necklaces",
    collectionHandle: "heirloom-jewellery",
    weight: 5,
    material: "14k Solid Yellow Gold / 18k Gold Vermeil",
    metadata: {
      department: "Jewellery",
      weight_grams: "4.2g",
      stone: "Freshwater Pearl / Lab-Grown Diamond",
    },
    options: [
      { title: "Material", values: ["14k Yellow Gold", "18k Gold Vermeil"] },
      { title: "Weight", values: ["4.2g"] },
      { title: "Stone", values: ["Freshwater Pearl", "Lab-Grown Diamond"] },
      { title: "Size", values: ["16 in", "18 in"] },
    ],
    variants: [
      {
        title: "18k Gold Vermeil / 4.2g / Freshwater Pearl / 16 in",
        sku: "YM-NCK-SOL-GV-PRL-16",
        options: {
          Material: "18k Gold Vermeil",
          Weight: "4.2g",
          Stone: "Freshwater Pearl",
          Size: "16 in",
        },
        inr: 9500,
        usd: 118,
        eur: 110,
      },
      {
        title: "14k Yellow Gold / 4.2g / Lab-Grown Diamond / 18 in",
        sku: "YM-NCK-SOL-14K-DIA-18",
        options: {
          Material: "14k Yellow Gold",
          Weight: "4.2g",
          Stone: "Lab-Grown Diamond",
          Size: "18 in",
        },
        inr: 14500,
        usd: 180,
        eur: 165,
      },
    ],
  },
  {
    title: "Architectural Hoop Earrings",
    handle: "ym-architectural-hoop-earrings",
    subtitle: "Jewellery — Pavé White Topaz Hoops",
    description:
      "Balanced sculptural hoops set with pavé white topaz along the outer edge and secure click-post clasps.",
    parentCategoryHandle: "jewellery",
    categoryHandle: "earrings",
    collectionHandle: "heirloom-jewellery",
    weight: 6,
    material: "18k Gold Vermeil / 925 Sterling Silver",
    metadata: {
      department: "Jewellery",
      weight_grams: "6.0g",
      stone: "Pavé White Topaz",
    },
    options: [
      { title: "Material", values: ["18k Gold Vermeil", "925 Sterling Silver"] },
      { title: "Weight", values: ["6.0g"] },
      { title: "Stone", values: ["Pavé White Topaz"] },
      { title: "Size", values: ["18mm", "24mm"] },
    ],
    variants: [
      {
        title: "18k Gold Vermeil / 6.0g / Pavé White Topaz / 18mm",
        sku: "YM-EAR-HP-GV-18",
        options: {
          Material: "18k Gold Vermeil",
          Weight: "6.0g",
          Stone: "Pavé White Topaz",
          Size: "18mm",
        },
        inr: 4900,
        usd: 62,
        eur: 58,
      },
      {
        title: "925 Sterling Silver / 6.0g / Pavé White Topaz / 24mm",
        sku: "YM-EAR-HP-SS-24",
        options: {
          Material: "925 Sterling Silver",
          Weight: "6.0g",
          Stone: "Pavé White Topaz",
          Size: "24mm",
        },
        inr: 5200,
        usd: 66,
        eur: 60,
      },
    ],
  },
  {
    title: "Minimalist Cuff Bracelet",
    handle: "ym-minimalist-cuff-bracelet",
    subtitle: "Jewellery — Hand-Brushed Cuff",
    description:
      "Satin-brushed open cuff bracelet with optional bezel-set smoky quartz terminal cabochon.",
    parentCategoryHandle: "jewellery",
    categoryHandle: "bracelets",
    collectionHandle: "seasonal-edit",
    weight: 18,
    material: "18k Gold Vermeil / 925 Sterling Silver",
    metadata: {
      department: "Jewellery",
      weight_grams: "18.0g",
      stone: "Smoky Quartz / Plain",
    },
    options: [
      { title: "Material", values: ["18k Gold Vermeil", "925 Sterling Silver"] },
      { title: "Weight", values: ["18.0g"] },
      { title: "Stone", values: ["Smoky Quartz", "No Stone"] },
      { title: "Size", values: ["S/M", "M/L"] },
    ],
    variants: [
      {
        title: "18k Gold Vermeil / 18.0g / Smoky Quartz / S/M",
        sku: "YM-BRC-CUF-GV-QTZ-SM",
        options: {
          Material: "18k Gold Vermeil",
          Weight: "18.0g",
          Stone: "Smoky Quartz",
          Size: "S/M",
        },
        inr: 7400,
        usd: 92,
        eur: 85,
      },
      {
        title: "925 Sterling Silver / 18.0g / No Stone / M/L",
        sku: "YM-BRC-CUF-SS-PLN-ML",
        options: {
          Material: "925 Sterling Silver",
          Weight: "18.0g",
          Stone: "No Stone",
          Size: "M/L",
        },
        inr: 6400,
        usd: 80,
        eur: 74,
      },
    ],
  },
]

export default async function seedYmStore({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const fulfillmentModuleService = container.resolve(
    ModuleRegistrationName.FULFILLMENT
  )

  // 1. Store supported currencies (INR default + USD + EUR)
  const { data: stores } = await query.graph({
    entity: "store",
    fields: [
      "id",
      "name",
      "default_sales_channel_id",
      "supported_currencies.currency_code",
      "supported_currencies.is_default",
    ],
  })
  const store = stores[0]
  if (!store) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "No store found. Run initial migrations first."
    )
  }

  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        name: "Y&M Store",
        supported_currencies: [
          { currency_code: "inr", is_default: true },
          { currency_code: "usd", is_default: false },
          { currency_code: "eur", is_default: false },
        ],
      },
    },
  })
  logger.info("Updated Store name to Y&M Store with INR (default), USD, EUR.")

  // 2. Regions: India (in/inr), International (us,ca,ae,sg,au/usd), Europe (eur + Razorpay)
  const { data: existingRegions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "currency_code", "metadata", "countries.iso_2"],
  })

  let indiaRegion = existingRegions.find((r) => r.name === "India")
  if (!indiaRegion) {
    const { result } = await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "India",
            currency_code: "inr",
            countries: INDIA_COUNTRIES,
            payment_providers: INDIA_PAYMENT_PROVIDERS,
            metadata: {
              return_window_days: 14,
              free_returns: true,
              shipping_rate: 150,
              handling_days_min: 0,
              handling_days_max: 1,
              transit_days_min: 2,
              transit_days_max: 4,
            },
          },
        ],
      },
    })
    indiaRegion = result[0] as unknown as typeof existingRegions[number]
    logger.info(`Created region India (${indiaRegion.id})`)
  } else {
    await updateRegionsWorkflow(container).run({
      input: {
        selector: { id: indiaRegion.id },
        update: {
          payment_providers: INDIA_PAYMENT_PROVIDERS,
        },
      },
    })
  }

  let intlRegion = existingRegions.find((r) => r.name === "International")
  if (!intlRegion) {
    const { result } = await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "International",
            currency_code: "usd",
            countries: INTERNATIONAL_COUNTRIES,
            payment_providers: PAYMENT_PROVIDERS,
            metadata: {
              return_window_days: 30,
              free_returns: false,
              shipping_rate: 25,
              handling_days_min: 1,
              handling_days_max: 2,
              transit_days_min: 5,
              transit_days_max: 8,
            },
          },
        ],
      },
    })
    intlRegion = result[0] as unknown as typeof existingRegions[number]
    logger.info(`Created region International (${intlRegion.id})`)
  } else {
    await updateRegionsWorkflow(container).run({
      input: {
        selector: { id: intlRegion.id },
        update: {
          payment_providers: PAYMENT_PROVIDERS,
        },
      },
    })
  }

  const europeRegion = existingRegions.find((r) => r.name === "Europe")
  if (europeRegion) {
    await updateRegionsWorkflow(container).run({
      input: {
        selector: { id: europeRegion.id },
        update: {
          payment_providers: PAYMENT_PROVIDERS,
        },
      },
    })
    logger.info("Updated Europe region payment providers.")
  }

  // 3. Tax regions for India & International countries
  const { data: existingTaxRegions } = await query.graph({
    entity: "tax_region",
    fields: ["id", "country_code"],
  })
  const existingTaxCountries = new Set(
    existingTaxRegions.map((tr) => tr.country_code?.toLowerCase())
  )
  const missingTaxCountries = [...INDIA_COUNTRIES, ...INTERNATIONAL_COUNTRIES].filter(
    (code) => !existingTaxCountries.has(code)
  )
  if (missingTaxCountries.length) {
    await createTaxRegionsWorkflow(container).run({
      input: missingTaxCountries.map((country_code) => ({
        country_code,
        provider_id: "tp_system",
      })),
    })
    logger.info(`Created tax regions for: ${missingTaxCountries.join(", ")}`)
  }

  // 4. Stock location & fulfillment for India + International
  const { data: salesChannels } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  })
  const salesChannel = salesChannels[0]
  if (!salesChannel) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "No sales channel found.")
  }

  const { data: shippingProfiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  })
  const shippingProfile = shippingProfiles[0]
  if (!shippingProfile) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "No shipping profile found."
    )
  }

  const { data: existingLocations } = await query.graph({
    entity: "stock_location",
    fields: ["id", "name"],
  })
  let mumbaiLocationId = existingLocations.find(
    (l) => l.name === "Y&M Studio — Mumbai"
  )?.id
  if (!mumbaiLocationId) {
    const { result } = await createStockLocationsWorkflow(container).run({
      input: {
        locations: [
          {
            name: "Y&M Studio — Mumbai",
            address: {
              city: "Mumbai",
              country_code: "IN",
              address_1: "Kala Ghoda, Fort",
              postal_code: "400001",
            },
          },
        ],
      },
    })
    mumbaiLocationId = result[0].id
    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: mumbaiLocationId },
      [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
    })
    await linkSalesChannelsToStockLocationWorkflow(container).run({
      input: {
        id: mumbaiLocationId,
        add: [salesChannel.id],
      },
    })
    logger.info(
      `Created stock location Y&M Studio — Mumbai (${mumbaiLocationId})`
    )
  }

  const { data: existingFulfillmentSets } = await query.graph({
    entity: "fulfillment_set",
    fields: ["id", "name", "service_zones.id", "service_zones.name"],
  })
  const ymFulfillmentSet = existingFulfillmentSets.find(
    (fs) => fs.name === "Y&M Global Fulfillment"
  )

  if (!ymFulfillmentSet) {
    const fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
      name: "Y&M Global Fulfillment",
      type: "shipping",
      service_zones: [
        {
          name: "India Delivery Zone",
          geo_zones: INDIA_COUNTRIES.map((country_code) => ({
            country_code,
            type: "country" as const,
          })),
        },
        {
          name: "International Delivery Zone",
          geo_zones: INTERNATIONAL_COUNTRIES.map((country_code) => ({
            country_code,
            type: "country" as const,
          })),
        },
      ],
    })

    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: mumbaiLocationId },
      [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
    })

    const indiaZone = fulfillmentSet.service_zones.find(
      (z) => z.name === "India Delivery Zone"
    )!
    const intlZone = fulfillmentSet.service_zones.find(
      (z) => z.name === "International Delivery Zone"
    )!

    await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: "Free Standard Delivery",
          price_type: "flat",
          provider_id: "manual_manual",
          service_zone_id: indiaZone.id,
          shipping_profile_id: shippingProfile.id,
          type: {
            label: "Standard India",
            description: "Complimentary delivery across India in 2–4 business days.",
            code: "standard-in",
          },
          prices: [
            { currency_code: "inr", amount: 0 },
            { region_id: indiaRegion.id, amount: 0 },
          ],
          rules: [
            { attribute: "enabled_in_store", value: "true", operator: "eq" },
            { attribute: "is_return", value: "false", operator: "eq" },
          ],
        },
        {
          name: "Express Courier (India)",
          price_type: "flat",
          provider_id: "manual_manual",
          service_zone_id: indiaZone.id,
          shipping_profile_id: shippingProfile.id,
          type: {
            label: "Express India",
            description: "Priority air dispatch in 1–2 business days.",
            code: "express-in",
          },
          prices: [
            { currency_code: "inr", amount: 350 },
            { region_id: indiaRegion.id, amount: 350 },
          ],
          rules: [
            { attribute: "enabled_in_store", value: "false", operator: "eq" },
            { attribute: "is_return", value: "false", operator: "eq" },
          ],
        },
        {
          name: "International Standard",
          price_type: "flat",
          provider_id: "manual_manual",
          service_zone_id: intlZone.id,
          shipping_profile_id: shippingProfile.id,
          type: {
            label: "International Standard",
            description: "Tracked international shipping in 5–8 business days.",
            code: "standard-intl",
          },
          prices: [
            { currency_code: "usd", amount: 25 },
            { currency_code: "eur", amount: 22 },
            { region_id: intlRegion.id, amount: 25 },
          ],
          rules: [
            { attribute: "enabled_in_store", value: "true", operator: "eq" },
            { attribute: "is_return", value: "false", operator: "eq" },
          ],
        },
        {
          name: "International Express",
          price_type: "flat",
          provider_id: "manual_manual",
          service_zone_id: intlZone.id,
          shipping_profile_id: shippingProfile.id,
          type: {
            label: "International Express",
            description: "Priority DHL/FedEx delivery in 2–4 business days.",
            code: "express-intl",
          },
          prices: [
            { currency_code: "usd", amount: 45 },
            { currency_code: "eur", amount: 40 },
            { region_id: intlRegion.id, amount: 45 },
          ],
          rules: [
            { attribute: "enabled_in_store", value: "true", operator: "eq" },
            { attribute: "is_return", value: "false", operator: "eq" },
          ],
        },
      ],
    })
    logger.info("Created India & International shipping options.")
  }

  // 5. Categories: Clothing & Jewellery + subcategories
  const ensureCategory = async (
    name: string,
    handle: string,
    description: string,
    parentId?: string
  ) => {
    const { data } = await query.graph({
      entity: "product_category",
      fields: ["id", "name", "handle"],
      filters: { handle },
    })
    if (data[0]) {
      return data[0]
    }
    const { result } = await createProductCategoriesWorkflow(container).run({
      input: {
        product_categories: [
          {
            name,
            handle,
            description,
            is_active: true,
            is_internal: false,
            ...(parentId ? { parent_category_id: parentId } : {}),
          },
        ],
      },
    })
    logger.info(`Created category ${name} (${handle})`)
    return result[0]
  }

  const clothingRoot = await ensureCategory(
    "Clothing",
    "clothing",
    "Tailored shirts, pleated trousers, fine knitwear, and breathable wardrobe staples."
  )
  const jewelleryRoot = await ensureCategory(
    "Jewellery",
    "jewellery",
    "Sculptural rings, fine chains, hoops, and hand-brushed cuffs in gold and sterling silver."
  )

  const categoryByHandle = new Map<string, string>([
    ["clothing", clothingRoot.id],
    ["jewellery", jewelleryRoot.id],
  ])

  const subCategories: Array<{
    name: string
    handle: string
    description: string
    parentId: string
  }> = [
    {
      name: "Shirts & Tops",
      handle: "shirts-tops",
      description: "Linen and organic cotton shirts with relaxed tailoring.",
      parentId: clothingRoot.id,
    },
    {
      name: "Tailored Trousers",
      handle: "tailored-trousers",
      description: "Pleated wool and breathable woven trousers.",
      parentId: clothingRoot.id,
    },
    {
      name: "Knitwear & Outerwear",
      handle: "knitwear-outerwear",
      description: "Fine-gauge merino knits and structured overshirts.",
      parentId: clothingRoot.id,
    },
    {
      name: "Rings",
      handle: "rings",
      description: "Signet and sculptural everyday rings.",
      parentId: jewelleryRoot.id,
    },
    {
      name: "Necklaces",
      handle: "necklaces",
      description: "Fine chains and solitaire pendants.",
      parentId: jewelleryRoot.id,
    },
    {
      name: "Earrings",
      handle: "earrings",
      description: "Architectural hoops and stone-set earrings.",
      parentId: jewelleryRoot.id,
    },
    {
      name: "Bracelets",
      handle: "bracelets",
      description: "Minimalist cuffs and heirloom bracelets.",
      parentId: jewelleryRoot.id,
    },
  ]

  for (const sub of subCategories) {
    const created = await ensureCategory(
      sub.name,
      sub.handle,
      sub.description,
      sub.parentId
    )
    categoryByHandle.set(sub.handle, created.id)
  }

  // 6. Collections
  const collectionSpecs = [
    { title: "Signature Clothing", handle: "signature-clothing" },
    { title: "Heirloom Jewellery", handle: "heirloom-jewellery" },
    { title: "Seasonal Edit", handle: "seasonal-edit" },
  ]
  const { data: existingCollections } = await query.graph({
    entity: "product_collection",
    fields: ["id", "title", "handle"],
  })
  const missingCollections = collectionSpecs.filter(
    (c) => !existingCollections.some((ec) => ec.handle === c.handle)
  )
  if (missingCollections.length) {
    await createCollectionsWorkflow(container).run({
      input: { collections: missingCollections },
    })
    logger.info(`Created ${missingCollections.length} collection(s).`)
  }
  const { data: allCollections } = await query.graph({
    entity: "product_collection",
    fields: ["id", "handle"],
  })
  const collectionByHandle = new Map(
    allCollections.map((c) => [c.handle, c.id])
  )

  // 7. Create Y&M Clothing & Jewellery products
  const { data: existingProducts } = await query.graph({
    entity: "product",
    fields: ["id", "handle"],
  })
  const existingHandles = new Set(existingProducts.map((p) => p.handle))
  const productsToCreate = YM_PRODUCTS.filter(
    (p) => !existingHandles.has(p.handle)
  )

  if (productsToCreate.length) {
    await createProductsWorkflow(container).run({
      input: {
        products: productsToCreate.map((spec) => ({
          title: spec.title,
          handle: spec.handle,
          subtitle: spec.subtitle,
          description: spec.description,
          status: ProductStatus.PUBLISHED,
          weight: spec.weight,
          material: spec.material,
          metadata: spec.metadata,
          shipping_profile_id: shippingProfile.id,
          category_ids: [
            categoryByHandle.get(spec.parentCategoryHandle)!,
            categoryByHandle.get(spec.categoryHandle)!,
          ],
          collection_id: collectionByHandle.get(spec.collectionHandle),
          sales_channels: [{ id: salesChannel.id }],
          options: spec.options,
          variants: spec.variants.map((v) => ({
            title: v.title,
            sku: v.sku,
            options: v.options,
            prices: [
              { amount: v.inr, currency_code: "inr" },
              { amount: v.usd, currency_code: "usd" },
              { amount: v.eur, currency_code: "eur" },
            ],
          })),
        })),
      },
    })
    logger.info(`Created ${productsToCreate.length} Y&M Store product(s).`)
  }

  // Ensure all Y&M products are linked to both their root (clothing/jewellery) and sub-category
  const { data: ymExistingRows } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "categories.id"],
    filters: { handle: YM_PRODUCTS.map((p) => p.handle) },
  })
  const productsNeedingParentCat = ymExistingRows
    .map((row) => {
      const spec = YM_PRODUCTS.find((p) => p.handle === row.handle)
      if (!spec) return null
      const desiredIds = [
        categoryByHandle.get(spec.parentCategoryHandle)!,
        categoryByHandle.get(spec.categoryHandle)!,
      ]
      const currentIds = new Set(
        (row.categories ?? []).map((c) => c?.id).filter(Boolean)
      )
      if (desiredIds.every((id) => currentIds.has(id))) {
        return null
      }
      return { id: row.id, category_ids: desiredIds }
    })
    .filter((item): item is { id: string; category_ids: string[] } => Boolean(item))

  if (productsNeedingParentCat.length) {
    await updateProductsWorkflow(container).run({
      input: { products: productsNeedingParentCat },
    })
    logger.info(
      `Linked ${productsNeedingParentCat.length} Y&M product(s) to parent categories.`
    )
  }

  // 8. Ensure existing starter variants also have INR prices so /in works uniformly
  const { data: allProductsWithPrices } = await query.graph({
    entity: "product",
    fields: [
      "id",
      "handle",
      "variants.id",
      "variants.price_set.prices.id",
      "variants.price_set.prices.amount",
      "variants.price_set.prices.currency_code",
    ],
  })

  const variantPricesToUpsert: Array<{
    variant_id: string
    product_id: string
    prices: Array<{ id?: string; amount: number; currency_code: string }>
  }> = []

  for (const product of allProductsWithPrices) {
    for (const variant of product.variants ?? []) {
      const prices = (variant?.price_set?.prices ?? []).filter(Boolean)
      const hasInr = prices.some(
        (p) => p?.currency_code?.toLowerCase() === "inr"
      )
      if (!hasInr && variant?.id) {
        const eurOrUsd =
          prices.find((p) => p?.currency_code?.toLowerCase() === "eur") ??
          prices[0]
        const baseAmount = Number(eurOrUsd?.amount ?? 15)
        const inrAmount = Math.max(499, Math.round(baseAmount * 90))
        variantPricesToUpsert.push({
          variant_id: variant.id,
          product_id: product.id,
          prices: [
            ...prices.map((p) => ({
              id: p!.id,
              amount: Number(p!.amount),
              currency_code: p!.currency_code!,
            })),
            { amount: inrAmount, currency_code: "inr" },
          ],
        })
      }
    }
  }

  if (variantPricesToUpsert.length) {
    await upsertVariantPricesWorkflow(container).run({
      input: {
        variantPrices: variantPricesToUpsert,
        previousVariantIds: variantPricesToUpsert.map((v) => v.variant_id),
      },
    })
    logger.info(
      `Added INR prices to ${variantPricesToUpsert.length} existing variant(s).`
    )
  }

  // 9. Stock all inventory items at Y&M Studio — Mumbai so India & International checkout succeed
  const { data: inventoryItems } = await query.graph({
    entity: "inventory_item",
    fields: ["id", "location_levels.id", "location_levels.location_id"],
  })
  const missingLevels = inventoryItems
    .filter(
      (item) =>
        !(item.location_levels ?? []).some(
          (lvl) => lvl?.location_id === mumbaiLocationId
        )
    )
    .map((item) => ({
      inventory_item_id: item.id,
      location_id: mumbaiLocationId,
      stocked_quantity: 50,
    }))

  if (missingLevels.length) {
    await createInventoryLevelsWorkflow(container).run({
      input: { inventory_levels: missingLevels },
    })
    logger.info(
      `Stocked ${missingLevels.length} inventory item(s) at Y&M Studio — Mumbai.`
    )
  }

  // 10. Refresh search index so INR prices and new Clothing/Jewellery items are searchable
  const search = container.resolve(Modules.SEARCH)
  const { data: indexedProducts } = await query.graph({
    entity: "product",
    fields: ["id"],
  })

  await search.ingest({
    name: "product.created",
    data: indexedProducts.map((p) => ({ id: p.id })),
  } as never)

  logger.info(
    `Y&M Store seed complete (${indexedProducts.length} products indexed).`
  )
}
