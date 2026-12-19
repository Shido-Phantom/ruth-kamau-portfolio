from marshmallow import Schema, ValidationError, fields, pre_load, validate

PERIOD = validate.Regexp(r"^(\d{4}(-(0[1-9]|1[0-2]))?)?$", error="Use YYYY or YYYY-MM.")
END_PERIOD = validate.Regexp(r"^((\d{4}(-(0[1-9]|1[0-2]))?)?|present)$", error="Use YYYY, YYYY-MM or present.")
ICON = validate.Regexp(r"^bi-[a-z0-9-]+$", error="Use a Bootstrap Icons class.")
IMAGE_PATH = validate.Regexp(
    r"^/images/[a-z0-9_-]+(/[a-z0-9_-]+)*\.(webp|jpg|jpeg|png)$",
    error="Use a path under /images/ (frontend/public/images).",
)


class ImageSchema(Schema):
    src = fields.String(required=True, validate=IMAGE_PATH)
    alt = fields.String(required=True, validate=validate.Length(min=1))


class LanguageSchema(Schema):
    name = fields.String(required=True)
    level = fields.String(required=True)


class BadgeSchema(Schema):
    icon = fields.String(required=True, validate=ICON)
    label = fields.String(required=True)


class ProfileSchema(Schema):
    name = fields.String(required=True, validate=validate.Length(min=1))
    title = fields.String(required=True)
    headline = fields.List(fields.String(), required=True)
    tagline = fields.String(required=True)
    roles = fields.List(fields.String(), required=True, validate=validate.Length(min=1))
    badges = fields.List(fields.Nested(BadgeSchema), required=True)
    timeZone = fields.String(required=True)
    photo = fields.Nested(ImageSchema, required=True, allow_none=True)
    workSetupImage = fields.Nested(ImageSchema, required=True)
    location = fields.String(required=True)
    email = fields.Email(required=True)
    languages = fields.List(fields.Nested(LanguageSchema), required=True)
    availability = fields.String(required=True)
    workSetup = fields.String(required=True)
    summary = fields.String(required=True)
    linkedin = fields.Url(load_default=None, allow_none=True)


class StatSchema(Schema):
    id = fields.String(required=True)
    label = fields.String(required=True)
    value = fields.Integer(required=True, validate=validate.Range(min=0))
    suffix = fields.String(required=True)
    icon = fields.String(required=True, validate=ICON)


class SkillGroupSchema(Schema):
    id = fields.String(required=True)
    category = fields.String(required=True)
    icon = fields.String(required=True, validate=ICON)
    items = fields.List(fields.String(), required=True, validate=validate.Length(min=1))


class ExperienceSchema(Schema):
    id = fields.String(required=True)
    role = fields.String(required=True)
    company = fields.String(required=True)
    location = fields.String(required=True)
    country = fields.String(required=True)
    mode = fields.String(required=True, validate=validate.OneOf(["remote", "onsite"]))
    start = fields.String(required=True, validate=PERIOD)
    end = fields.String(required=True, validate=END_PERIOD)
    impact = fields.List(fields.String(), required=True)
    highlights = fields.List(fields.String(), required=True)


class ServiceSchema(Schema):
    id = fields.String(required=True)
    title = fields.String(required=True)
    icon3d = fields.String(required=True, validate=IMAGE_PATH)
    image = fields.Nested(ImageSchema, required=True)
    description = fields.String(required=True)
    deliverables = fields.List(fields.String(), required=True)


class PlaceSchema(Schema):
    id = fields.String(required=True)
    country = fields.String(required=True)
    city = fields.String(required=True)
    image = fields.Nested(ImageSchema, required=True)


class ToolSchema(Schema):
    name = fields.String(required=True)
    icon = fields.String(required=True, validate=ICON)


class CardSchema(Schema):
    id = fields.String(required=True)
    icon = fields.String(required=True, validate=ICON)
    title = fields.String(required=True)
    text = fields.String(required=True)


class TestimonialSchema(Schema):
    id = fields.String(required=True)
    quote = fields.String(required=True)
    name = fields.String(required=True)
    role = fields.String(required=True)
    company = fields.String(required=True)


class EducationSchema(Schema):
    id = fields.String(required=True)
    title = fields.String(required=True)
    institution = fields.String(required=True)
    location = fields.String(required=True)
    start = fields.String(required=True, validate=PERIOD)
    end = fields.String(required=True, validate=PERIOD)
    description = fields.String(required=True)
    type = fields.String(required=True, validate=validate.OneOf(["certification", "degree", "diploma"]))


class StoredMessageSchema(Schema):
    id = fields.String(required=True)
    name = fields.String(required=True)
    email = fields.Email(required=True)
    subject = fields.String(required=True)
    message = fields.String(required=True)
    createdAt = fields.String(required=True)


class PlanSchema(Schema):
    id = fields.String(required=True)
    name = fields.String(required=True)
    subtitle = fields.String(required=True)
    price = fields.Integer(required=True, validate=validate.Range(min=0))
    hours = fields.String(required=True)
    # "for" is a Python keyword, so the attribute has another name.
    for_ = fields.String(required=True, data_key="for")
    popular = fields.Boolean(required=True)
    features = fields.List(fields.String(), required=True, validate=validate.Length(min=1))


class PackagesSchema(Schema):
    intro = fields.String(required=True)
    plans = fields.List(fields.Nested(PlanSchema), required=True)
    extras = fields.List(fields.Nested(CardSchema), required=True)


SAMPLE_PDF = validate.Regexp(r"^/samples/[a-z0-9-]+\.pdf$", error="Use a path under /samples/ (frontend/public/samples).")


class SampleSchema(Schema):
    id = fields.String(required=True)
    number = fields.String(required=True)
    category = fields.String(required=True)
    title = fields.String(required=True)
    scenario = fields.String(required=True)
    built = fields.String(required=True)
    result = fields.String(required=True)
    image = fields.Nested(ImageSchema, required=True)
    pdf = fields.String(required=True, validate=SAMPLE_PDF)


class SamplesSchema(Schema):
    intro = fields.String(required=True)
    note = fields.String(required=True)
    items = fields.List(fields.Nested(SampleSchema), required=True, validate=validate.Length(min=1))


class PortfolioSchema(Schema):
    profile = fields.Nested(ProfileSchema, required=True)
    stats = fields.List(fields.Nested(StatSchema), required=True)
    differentiators = fields.List(fields.Nested(CardSchema), required=True)
    services = fields.List(fields.Nested(ServiceSchema), required=True)
    tools = fields.List(fields.Nested(ToolSchema), required=True)
    skills = fields.List(fields.Nested(SkillGroupSchema), required=True)
    experience = fields.List(fields.Nested(ExperienceSchema), required=True)
    places = fields.List(fields.Nested(PlaceSchema), required=True)
    process = fields.List(fields.Nested(CardSchema), required=True)
    education = fields.List(fields.Nested(EducationSchema), required=True)
    testimonials = fields.List(fields.Nested(TestimonialSchema), required=True)
    packages = fields.Nested(PackagesSchema, load_default=None, allow_none=True)
    samples = fields.Nested(SamplesSchema, load_default=None, allow_none=True)
    messages = fields.List(fields.Nested(StoredMessageSchema), required=True)


class MessageSchema(Schema):
    name = fields.String(required=True, validate=validate.Length(min=2, max=100))
    email = fields.Email(required=True, validate=validate.Length(max=254))
    subject = fields.String(load_default="", validate=validate.Length(max=150))
    message = fields.String(required=True, validate=validate.Length(min=10, max=5000))
    website = fields.String(load_default="", load_only=True)

    @pre_load
    def strip_strings(self, data, **kwargs):
        if not isinstance(data, dict):
            return data
        return {k: v.strip() if isinstance(v, str) else v for k, v in data.items()}


def validate_db(data):
    errors = PortfolioSchema().validate(data)
    if errors:
        raise ValidationError(errors)
